import { useEffect, useState } from 'react'
import './App.css'
import CoinCollection from './coinCollection.jsx'
import goldCoinImage from './assets/gold_catcoin.png'

const GRAMS_PER_TROY_OUNCE = 31.1034768
// conversion fun :D

const EMPTY_FORM = {
  name: '',
  number: '',
  production_run: '',
  // Added from LLM - date picker
  purchase_date: '',
  // Added from LLM - date picker
  description: '',
  circulation_or_bullion: '',
  gold_or_silver: '',
  purity: '',
  weight: '',
  weight_unit: 'g',
}// Explainer =====
// This is the initial state of the form. 
// It contains all the fields that the user can fill out when adding or editing a coin. 
// Each field is initialized to an empty string, except for weight_unit which defaults 
// to 'g' (grams). This object is used to reset the form after submission or 
// when canceling an edit.

function normalizeCoin(coin) {
  return {
    ...coin, //...coin, means "take all the properties of the coin object and include them in this new object"
    id: coin._id,
    number: coin.number ?? coin.count,
  }
}// Explainer =====
// This thing standardizes the coin data so that the 
// rest of the app can work with a predictable format.

function getFieldError(field) {
  if (
    (field.type === 'text' || field.tagName === 'TEXTAREA') &&
    field.value !== '' &&
    field.value.trim() === ''
  ) {
    return 'Enter a value that is not just whitespace.'
  }

  return field.validationMessage
}// Explainer =====
// Returns the validation message for a field, or a custom message 
// if the field is empty but not valid.

function App() { // the actual guts of the app - specifically the form and the list of coins
  const [coins, setCoins] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [editingId, setEditingId] = useState(null)
  const [formStatus, setFormStatus] = useState('')

  const isEditing = editingId !== null

  useEffect(() => {
    async function loadCoins() {
      try {
        const response = await fetch('/api/coin-collection')
        const data = await response.json().catch(() => [])

        if (!response.ok) {
          throw new Error(data.error || 'Unable to load coins.')
        }

        setCoins(data.map(normalizeCoin))
      } catch (error) {
        setFormStatus(error.message || 'Unable to load coins.')
      } finally {
        setIsLoading(false)
      }
    }

    loadCoins()
  }, [])

  function clearError(name) {
    setErrors((currentErrors) => {
      const nextErrors = { ...currentErrors }
      delete nextErrors[name]
      return nextErrors
    })
  }// Explainer =====
  // This function removes the error message for a specific field from the errors state. 
  // It creates a new object without the specified field's error and updates the state.

  function resetForm() {
    setForm(EMPTY_FORM)
    setErrors({})
    setEditingId(null)
  }// Explainer =====
  // This function resets the form to its initial state, clears any errors, 
  // and exits edit mode by setting editingId to null.

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
    clearError(name)
    setFormStatus('')
  }// Explainer =====
  // This function updates the form state when a user types into an input field. 
  // It also clears any existing error for that field and resets the form status message.

  function handleWeightUnitChange(event) {
    const nextUnit = event.target.value

    setForm((currentForm) => {
      let nextWeight = currentForm.weight
      const weight = Number(currentForm.weight)

      if (currentForm.weight !== '' && Number.isFinite(weight)) {
        const convertedWeight =
          currentForm.weight_unit === 'g'
            ? weight / GRAMS_PER_TROY_OUNCE
            : weight * GRAMS_PER_TROY_OUNCE
        nextWeight = convertedWeight.toFixed(nextUnit === 'g' ? 2 : 5)
      }

      return { ...currentForm, weight_unit: nextUnit, weight: nextWeight }
    })

    clearError('weight')
  }// Explainer =====
  // This function handles the change of the weight unit (grams or troy ounces). 
  // It converts the weight value to the new unit and updates the form state accordingly. 
  // It also clears any existing error for the weight field.

  function handleBlur(event) {
    const field = event.target
    if (!field.willValidate) return

    const error = getFieldError(field)
    if (error) {
      setErrors((currentErrors) => ({ ...currentErrors, [field.name]: error }))
    }
  }// Explainer =====
  // This function validates a field when it loses focus (onBlur event). 
  // If the field is invalid, it updates the errors state with the appropriate error message.

  async function handleSubmit(event) {
    event.preventDefault()

    const formElement = event.currentTarget
    const nextErrors = {}
    let firstInvalidField = null

    for (const field of formElement.elements) {
      if (!field.willValidate) continue

      const error = getFieldError(field)
      if (error) {
        nextErrors[field.name] = error
        firstInvalidField ??= field
      }
    }

    setErrors(nextErrors)

    if (firstInvalidField) {
      firstInvalidField.focus()
      setFormStatus('Please correct the highlighted fields.')
      return
    }

    const weight = Number(form.weight)
    const weightGrams =
      form.weight_unit === 'g' ? weight : weight * GRAMS_PER_TROY_OUNCE
    const weightTroyOunces =
      form.weight_unit === 'toz' ? weight : weight / GRAMS_PER_TROY_OUNCE
    const coin = {
      name: form.name.trim(),
      number: Number(form.number),
      count: Number(form.number),
      production_run: form.production_run.trim(),
      // Added from LLM - date picker
      purchase_date: form.purchase_date
        ? Math.floor(Date.parse(`${form.purchase_date}T00:00:00.000Z`) / 1000)
        : null,
      // Added from LLM - date picker
      description: form.description.trim(),
      circulation_or_bullion: form.circulation_or_bullion,
      gold_or_silver: form.gold_or_silver,
      purity: Number(form.purity),
      weight_g: weightGrams,
      weight_toz: weightTroyOunces,
      AMW_toz: Number((weightTroyOunces * Number(form.purity)).toFixed(5)),
    }

    setIsSaving(true)
    setFormStatus(isEditing ? 'Updating coin…' : 'Saving coin…')

    try {
      const response = await fetch(
        isEditing
          ? `/api/coin-collection/${encodeURIComponent(editingId)}`
          : '/api/coin-collection',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(coin),
        },
      )
      const savedCoin = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(savedCoin.error || 'Unable to save the coin.')
      }

      const normalizedCoin = normalizeCoin(savedCoin)
      if (isEditing) {
        setCoins((currentCoins) =>
          currentCoins.map((currentCoin) =>
            currentCoin.id === normalizedCoin.id ? normalizedCoin : currentCoin,
          ),
        )
      } else {
        setCoins((currentCoins) => [normalizedCoin, ...currentCoins])
      }

      resetForm()
      setFormStatus(isEditing ? 'Coin updated.' : 'Coin added.')
    } catch (error) {
      setFormStatus(error.message || 'Unable to save the coin.')
    } finally {
      setIsSaving(false)
    }
  }// Explainer =====
  // This function handles the form submission. It validates the form fields, 
  // constructs a coin object from the form data, and sends it to the server via 
  // a POST or PUT request depending on whether the user is adding a new coin or editing an existing one. 
  // It also updates the coins state and resets the form after a successful save.

  function startEdit(coin) {
    setEditingId(coin.id)
    setForm({
      name: coin.name,
      number: String(coin.number),
      production_run: coin.production_run,
      // Added from LLM - date picker
      purchase_date:
        Number.isFinite(coin.purchase_date)
          ? new Date(coin.purchase_date * 1000).toISOString().slice(0, 10)
          : '',
      // Added from LLM - date picker
      description: coin.description,
      circulation_or_bullion: coin.circulation_or_bullion,
      gold_or_silver: coin.gold_or_silver,
      purity: String(coin.purity),
      weight: String(coin.weight_g),
      weight_unit: 'g',
    })
    setErrors({})
    setFormStatus('')
    document.getElementById('name').focus()
  }// Explainer =====
  // This function populates the form with the data of the coin that the user wants to edit. 
  // It sets the editingId to the coin's id, fills the form state with the coin's details, 
  // clears any existing errors, and focuses on the name input field.

  function cancelEdit() {
    resetForm()
    setFormStatus('Edit canceled.')
  }// what it says on the tin, really

  async function deleteCoin(coin) {// delete coin function
    if (!window.confirm(`Are you sure you want to delete "${coin.name}"?`)) {
      return
    }

    try {
      const response = await fetch(
        `/api/coin-collection/${encodeURIComponent(coin.id)}`,
        { method: 'DELETE' },
      )

      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.error || 'Unable to delete the coin.')
      }// if the delete request fails, throw an error

      setCoins((currentCoins) =>
        currentCoins.filter((currentCoin) => currentCoin.id !== coin.id),
      )

      if (editingId === coin.id) {
        resetForm()
        setFormStatus('Coin deleted. The edit was canceled.')
      } else {
        setFormStatus('Coin deleted.')
      }
    } catch (error) {
      setFormStatus(error.message || 'Unable to delete the coin.')
    }
  }

  return (// the actual JSX that renders the form and the list of coins)
    <>
      <header className="page-header">
        <h1 id="title"> <span><img src={goldCoinImage} alt="Gold Coin" id="title-img"/></span>Coin Cat·alogue</h1>
      </header>

      <main className="layout">
        <section className="panel" aria-labelledby="form-heading">
          <h2 className="label" id="form-heading">
            {isEditing ? 'Edit Coin' : 'Add a Coin'}
          </h2>
          <p className="sublabel centerPara" id="form-description">
            {isEditing
              ? 'Update this coin and save your changes.'
              : 'Add a coin and its specifications to the collection.'}
          </p>

          <form id="coin-form" noValidate onSubmit={handleSubmit} onBlur={handleBlur}>
            <div className="field">
              <label htmlFor="name">Coin Name</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                maxLength="120"
                value={form.name}
                onChange={handleChange}
                aria-describedby="name-error"
                aria-invalid={Boolean(errors.name)}
              />
              <span className="error" id="name-error">
                {errors.name}
              </span>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="number">Number of coins</label>
                <input
                  id="number"
                  name="number"
                  type="number"
                  required
                  min="0"
                  step="1"
                  placeholder="2"
                  value={form.number}
                  onChange={handleChange}
                  aria-describedby="number-error"
                  aria-invalid={Boolean(errors.number)}
                />
                <span className="error" id="number-error">
                  {errors.number}
                </span>
              </div>

              <div className="field">
                <label htmlFor="production-run">Production run</label>
                <input
                  id="production-run"
                  name="production_run"
                  type="text"
                  required
                  maxLength="120"
                  placeholder="1878-1904, 1921"
                  value={form.production_run}
                  onChange={handleChange}
                  aria-describedby="production-run-error"
                  aria-invalid={Boolean(errors.production_run)}
                />
                <span className="error" id="production-run-error">
                  {errors.production_run}
                </span>
              </div>
            </div>

            {/* Added from LLM - date picker */}
            <div className="field">
              <label htmlFor="purchase-date">Date of purchase (optional)</label>
              <input
                id="purchase-date"
                name="purchase_date"
                type="date"
                value={form.purchase_date}
                onChange={handleChange}
                aria-describedby="purchase-date-help"
              />
              <span className="field-help" id="purchase-date-help">
                Completely optional, but may be helpful :D
              </span>
            </div>
            {/* Added from LLM - date picker */}

            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows="4"
                required
                maxLength="2000"
                value={form.description}
                onChange={handleChange}
                aria-describedby="description-error"
                aria-invalid={Boolean(errors.description)}
              />
              <span className="error" id="description-error">
                {errors.description}
              </span>
            </div>

            <fieldset
              className="field radio-field"
              aria-describedby="circulation-or-bullion-error"
            >
              <legend>Coin type</legend>
              <div className="radio-options">
                <label className="radio-button Bullion" htmlFor="type-bullion">
                  <input
                    type="radio"
                    id="type-bullion"
                    name="circulation_or_bullion"
                    value="bullion"
                    required
                    checked={form.circulation_or_bullion === 'bullion'}
                    onChange={handleChange}
                    aria-describedby="circulation-or-bullion-error"
                    aria-invalid={Boolean(errors.circulation_or_bullion)}
                  />
                  <span className="zalandoExpanded">Bullion</span>
                </label>

                <label className="radio-button Circ" htmlFor="type-circulation">
                  <input
                    type="radio"
                    id="type-circulation"
                    name="circulation_or_bullion"
                    value="circulation"
                    required
                    checked={form.circulation_or_bullion === 'circulation'}
                    onChange={handleChange}
                    aria-describedby="circulation-or-bullion-error"
                    aria-invalid={Boolean(errors.circulation_or_bullion)}
                  />
                  <span className="zalandoExpanded">Circulation</span>
                </label>
              </div>
              <span className="error" id="circulation-or-bullion-error">
                {errors.circulation_or_bullion}
              </span>
            </fieldset>

            <fieldset className="field radio-field" aria-describedby="gold-or-silver-error">
              <legend>Metal type</legend>
              <div className="radio-options">
                <label className="radio-button Ag" htmlFor="metal-silver">
                  <input
                    type="radio"
                    id="metal-silver"
                    name="gold_or_silver"
                    value="silver"
                    required
                    checked={form.gold_or_silver === 'silver'}
                    onChange={handleChange}
                    aria-describedby="gold-or-silver-error"
                    aria-invalid={Boolean(errors.gold_or_silver)}
                  />
                  <span className="zalandoExpanded">Silver</span>
                </label>

                <label className="radio-button Au" htmlFor="metal-gold">
                  <input
                    type="radio"
                    id="metal-gold"
                    name="gold_or_silver"
                    value="gold"
                    required
                    checked={form.gold_or_silver === 'gold'}
                    onChange={handleChange}
                    aria-describedby="gold-or-silver-error"
                    aria-invalid={Boolean(errors.gold_or_silver)}
                  />
                  <span className="zalandoExpanded">Gold</span>
                </label>
              </div>
              <span className="error" id="gold-or-silver-error">
                {errors.gold_or_silver}
              </span>
            </fieldset>

            <div className="field-row">
              <div className="field">
                <label htmlFor="purity">Metal purity</label>
                <input
                  id="purity"
                  name="purity"
                  type="number"
                  required
                  min="0"
                  max="1"
                  step="0.0001"
                  placeholder="0.9250"
                  value={form.purity}
                  onChange={handleChange}
                  aria-describedby="purity-error"
                  aria-invalid={Boolean(errors.purity)}
                />
                <span className="error" id="purity-error">
                  {errors.purity}
                </span>
              </div>

              <div className="field">
                <label htmlFor="weight-value">Weight</label>
                <div className="weight-entry">
                  <input
                    id="weight-value"
                    name="weight"
                    type="number"
                    required
                    min="0"
                    step="any"
                    placeholder="26.73"
                    value={form.weight}
                    onChange={handleChange}
                    aria-describedby="weight-value-error"
                    aria-invalid={Boolean(errors.weight)}
                  />
                  <select
                    id="weight-unit"
                    name="weight_unit"
                    value={form.weight_unit}
                    onChange={handleWeightUnitChange}
                    aria-label="Weight unit"
                    aria-describedby="weight-value-error"
                  >
                    <option value="g">g</option>
                    <option value="toz">troy oz</option>
                  </select>
                </div>
                <span className="error" id="weight-value-error">
                  {errors.weight}
                </span>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={isSaving}>
                {isSaving
                  ? 'Saving…'
                  : isEditing
                    ? 'Save changes'
                    : 'Add coin'}
              </button>
              {isEditing && (
                <button type="button" className="secondary-button" onClick={cancelEdit}>
                  Cancel edit
                </button>
              )}
            </div>

            <p className="form-status" role="status" aria-live="polite">
              {formStatus}
            </p>
          </form>
        </section>
        <CoinCollection
          coins={coins} // passing the coins state to the CoinCollection component
          isLoading={isLoading} // passing the isLoading state to the CoinCollection component
          onEdit={startEdit} // passing the startEdit function to the CoinCollection component
          onDelete={deleteCoin} // passing the deleteCoin function to the CoinCollection component
        />
      </main>
    </>
  )
}

export default App
