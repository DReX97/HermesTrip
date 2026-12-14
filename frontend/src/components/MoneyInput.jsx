import { isMoneyInput } from '../utils/money';

// Reusable monetary input with decimal restrictions
function MoneyInput({
    id,
    name,
    label,
    value,
    onChange,
    error
}) {
    return (
        <>
            <label htmlFor={id} className="form-label">
                {label}
            </label>

            <input
                id={id}
                name={name}
                type="text"
                inputMode="decimal"
                className={`form-control ${error ? 'is-invalid' : ''}`}
                value={value}
                onChange={event => {
                    if (isMoneyInput(event.target.value)) {
                        onChange(event);
                    }
                }}
                placeholder="e.g. 1,000.00"
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                required
            />

            {error && (
                <div
                    id={`${id}-error`}
                    className="invalid-feedback"
                >
                    {error}
                </div>
            )}
        </>
    );
}

export default MoneyInput;
