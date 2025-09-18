document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const temperatureInput = document.getElementById('temperature');
    const fromUnitSelect = document.getElementById('fromUnit');
    const toUnitSelect = document.getElementById('toUnit');
    const resultValueEl = document.getElementById('resultValue');
    const resultUnitEl = document.getElementById('resultUnit');
    const convertBtn = document.getElementById('convertBtn');
    const swapBtn = document.getElementById('swapBtn');
    const copyBtn = document.getElementById('copyBtn');
    const precisionSelect = document.getElementById('precision');
    const autoConvertToggle = document.getElementById('autoConvert');
    const errorElement = document.getElementById('error');

    // Conversion functions
    const convertToCelsius = (value, fromUnit) => {
        switch (fromUnit) {
            case 'fahrenheit':
                return (value - 32) * 5/9;
            case 'kelvin':
                return value - 273.15;
            default:
                return value;
        }
    };

    const convertFromCelsius = (value, toUnit) => {
        switch (toUnit) {
            case 'fahrenheit':
                return (value * 9/5) + 32;
            case 'kelvin':
                return value + 273.15;
            default:
                return value;
        }
    };

    const unitSymbol = (unit) => {
        switch (unit) {
            case 'celsius': return '°C';
            case 'fahrenheit': return '°F';
            case 'kelvin': return 'K';
            default: return '';
        }
    };

    const setKelvinMin = () => {
        if (fromUnitSelect.value === 'kelvin') {
            temperatureInput.setAttribute('min', '0');
        } else {
            temperatureInput.removeAttribute('min');
        }
    };

    // Main conversion function
    const convertTemperature = () => {
        // Clear previous error
        errorElement.textContent = '';
        
        // Get input value and validate
        const inputValue = parseFloat(temperatureInput.value);
        const fromUnit = fromUnitSelect.value;
        const toUnit = toUnitSelect.value;
        const precision = parseInt(precisionSelect.value, 10) || 0;

        if (isNaN(inputValue)) {
            errorElement.textContent = 'Please enter a valid number';
            resultValueEl.textContent = '—';
            resultUnitEl.textContent = unitSymbol(toUnit);
            return;
        }

        // Kelvin domain validation
        if (fromUnit === 'kelvin' && inputValue < 0) {
            errorElement.textContent = 'Kelvin cannot be negative (must be ≥ 0).';
            resultValueEl.textContent = '—';
            resultUnitEl.textContent = unitSymbol(toUnit);
            return;
        }

        try {
            // Convert to Celsius first, then to target unit
            const celsius = convertToCelsius(inputValue, fromUnit);
            let result = convertFromCelsius(celsius, toUnit);
            
            // Format with selected precision (no forced trailing zeros)
            const formatter = new Intl.NumberFormat(undefined, {
                maximumFractionDigits: precision
            });
            const formatted = formatter.format(result);

            // Update result display
            resultValueEl.textContent = formatted;
            resultUnitEl.textContent = unitSymbol(toUnit);
        } catch (error) {
            errorElement.textContent = 'An error occurred during conversion';
            console.error('Conversion error:', error);
        }
    };

    // Swap units
    const swapUnits = () => {
        const tempUnit = fromUnitSelect.value;
        fromUnitSelect.value = toUnitSelect.value;
        toUnitSelect.value = tempUnit;
        setKelvinMin();
        convertIfAuto();
    };

    // Copy result
    const copyResult = async () => {
        const value = resultValueEl.textContent;
        const unit = resultUnitEl.textContent;
        if (!value || value === '—') return;
        const text = `${value} ${unit}`;
        try {
            await navigator.clipboard.writeText(text);
            const original = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => (copyBtn.textContent = original), 1200);
        } catch (e) {
            console.warn('Clipboard copy failed', e);
        }
    };

    const convertIfAuto = () => {
        if (autoConvertToggle.checked) convertTemperature();
    }

    // Event Listeners
    convertBtn.addEventListener('click', convertTemperature);
    swapBtn.addEventListener('click', swapUnits);
    copyBtn.addEventListener('click', copyResult);
    precisionSelect.addEventListener('change', convertIfAuto);
    autoConvertToggle.addEventListener('change', convertIfAuto);
    fromUnitSelect.addEventListener('change', () => { setKelvinMin(); convertIfAuto(); });
    toUnitSelect.addEventListener('change', convertIfAuto);
    
    // Allow conversion on Enter key
    temperatureInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            convertTemperature();
        }
    });

    // Input validation - allow only numbers, decimal point, and minus sign
    temperatureInput.addEventListener('input', (e) => {
        // Allow numbers, single decimal point, and minus sign at the start
        e.target.value = e.target.value.replace(/[^0-9.-]/g, '');
        
        // Ensure only one decimal point
        if ((e.target.value.match(/\./g) || []).length > 1) {
            e.target.value = e.target.value.slice(0, -1);
        }
        
        // Ensure minus sign is only at the start
        if (e.target.value.includes('-') && e.target.value[0] !== '-') {
            e.target.value = e.target.value.replace('-', '');
        }

        // Kelvin cannot be negative
        if (fromUnitSelect.value === 'kelvin' && e.target.value.startsWith('-')) {
            e.target.value = e.target.value.replace('-', '');
        }

        convertIfAuto();
    });

    // Initialize with a default conversion
    temperatureInput.value = '0';
    setKelvinMin();
    convertTemperature();
});
