// Allow monetary input with a maximum of two decimal places
export function isMoneyInput(value) {
    return /^[0-9,]*(\.[0-9]{0,2})?$/.test(value);
}

// Validate and remove thousands separators
export function normaliseMoney(value, allowZero = false) {
    const pattern =
        /^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)(\.[0-9]{1,2})?$/;

    if (!pattern.test(value)) {
        return null;
    }

    const amount = value.replace(/,/g, '');

    if (!allowZero && Number(amount) <= 0) {
        return null;
    }

    // Match the backend's monetary size limit
    if (Number(amount) >= 10000000000) {
        return null;
    }

    return amount;
}

// Format monetary values for display
export function formatMoney(value) {
    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: 'EUR'
    }).format(Number(value));
}
