
/**
 * Division Calculator - Client-Side Logic
 * Handles input validation, division calculation, and result display
 * Pure vanilla JavaScript with no external dependencies
 */

// DOM Element References
const field1 = document.getElementById('field1');
const field2 = document.getElementById('field2');
const submitBtn = document.getElementById('submitBtn');
const resultContainer = document.getElementById('resultContainer');
const resultValue = document.getElementById('resultValue');
const field1Error = document.getElementById('field1-error');
const field2Error = document.getElementById('field2-error');

// State Management
let isCalculating = false;

/**
 * Validates a single input field
 * @param {HTMLInputElement} field - The input field to validate
 * @param {HTMLElement} errorElement - The error message element
 * @returns {Object} Validation result with isValid flag and errorMessage
 */
function validateField(field, errorElement) {
    const value = field.value.trim();
    
    // Check if field is empty
    if (value === '') {
        return {
            isValid: false,
            errorMessage: 'This field is required'
        };
    }
    
    // Parse the value to a number
    const numValue = parseFloat(value);
    
    // Check if value is a valid number
    if (isNaN(numValue)) {
        return {
            isValid: false,
            errorMessage: 'Please enter a valid number'
        };
    }
    
    // Check for infinite values
    if (!isFinite(numValue)) {
        return {
            isValid: false,
            errorMessage: 'Number is too large or invalid'
        };
    }
    
    return {
        isValid: true,
        errorMessage: '',
        value: numValue
    };
}

/**
 * Displays validation error for a field
 * @param {HTMLInputElement} field - The input field
 * @param {HTMLElement} errorElement - The error message element
 * @param {string} message - The error message to display
 */
function showFieldError(field, errorElement, message) {
    field.classList.add('error');
    errorElement.textContent = message;
    field.setAttribute('aria-invalid', 'true');
}

/**
 * Clears validation error for a field
 * @param {HTMLInputElement} field - The input field
 * @param {HTMLElement} errorElement - The error message element
 */
function clearFieldError(field, errorElement) {
    field.classList.remove('error');
    errorElement.textContent = '';
    field.removeAttribute('aria-invalid');
}

/**
 * Validates all input fields
 * @returns {Object} Validation result with isValid flag and parsed values
 */
function validateAllFields() {
    const validation1 = validateField(field1, field1Error);
    const validation2 = validateField(field2, field2Error);
    
    // Clear previous errors
    clearFieldError(field1, field1Error);
    clearFieldError(field2, field2Error);
    
    // Show errors if validation failed
    if (!validation1.isValid) {
        showFieldError(field1, field1Error, validation1.errorMessage);
    }
    
    if (!validation2.isValid) {
        showFieldError(field2, field2Error, validation2.errorMessage);
    }
    
    return {
        isValid: validation1.isValid && validation2.isValid,
        field1Value: validation1.value,
        field2Value: validation2.value
    };
}

/**
 * Checks if divisor is zero
 * @param {number} divisor - The divisor value
 * @returns {boolean} True if divisor is zero
 */
function isDivisionByZero(divisor) {
    return divisor === 0;
}

/**
 * Performs the division calculation
 * @param {number} dividend - The dividend (numerator)
 * @param {number} divisor - The divisor (denominator)
 * @returns {number} The quotient
 */
function calculateDivision(dividend, divisor) {
    return dividend / divisor;
}

/**
 * Formats the result for display
 * @param {number} result - The calculation result
 * @returns {string} Formatted result string
 */
function formatResult(result) {
    // Handle special cases
    if (!isFinite(result)) {
        return 'Result is infinite';
    }
    
    // Round to reasonable precision (avoid floating point artifacts)
    const rounded = Math.round(result * 1e10) / 1e10;
    
    // Format with thousands separator for large numbers
    if (Math.abs(rounded) >= 1000) {
        return rounded.toLocaleString('en-US', {
            maximumFractionDigits: 10
        });
    }
    
    return rounded.toString();
}

/**
 * Displays the calculation result
 * @param {string} message - The result message to display
 * @param {boolean} isError - Whether this is an error message
 */
function displayResult(message, isError = false) {
    resultValue.textContent = message;
    resultContainer.classList.remove('hidden', 'success', 'error');
    
    if (isError) {
        resultContainer.classList.add('error');
        resultContainer.setAttribute('aria-live', 'assertive');
    } else {
        resultContainer.classList.add('success');
        resultContainer.setAttribute('aria-live', 'polite');
    }
    
    // Smooth scroll to result if it's below the fold
    setTimeout(() => {
        resultContainer.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest' 
        });
    }, 100);
}

/**
 * Hides the result container
 */
function hideResult() {
    resultContainer.classList.add('hidden');
    resultContainer.classList.remove('success', 'error');
}

/**
 * Main calculation handler triggered by Submit button
 */
function handleCalculation() {
    // Prevent multiple simultaneous calculations
    if (isCalculating) {
        return;
    }
    
    isCalculating = true;
    submitBtn.disabled = true;
    
    try {
        // Validate all input fields
        const validation = validateAllFields();
        
        if (!validation.isValid) {
            hideResult();
            return;
        }
        
        const dividend = validation.field1Value;
        const divisor = validation.field2Value;
        
        // Check for division by zero
        if (isDivisionByZero(divisor)) {
            showFieldError(field2, field2Error, 'Divisor cannot be zero');
            displayResult('Cannot divide by zero', true);
            return;
        }
        
        // Perform the calculation
        const result = calculateDivision(dividend, divisor);
        
        // Format and display the result
        const formattedResult = formatResult(result);
        displayResult(formattedResult, false);
        
    } catch (error) {
        // Handle unexpected errors
        console.error('Calculation error:', error);
        displayResult('An unexpected error occurred', true);
    } finally {
        isCalculating = false;
        submitBtn.disabled = false;
    }
}

/**
 * Handles real-time input validation as user types
 * @param {Event} event - The input event
 */
function handleInputChange(event) {
    const field = event.target;
    const errorElement = field === field1 ? field1Error : field2Error;
    
    // Clear error when user starts typing
    clearFieldError(field, errorElement);
    
    // Hide result when inputs change
    hideResult();
}

/**
 * Handles Enter key press in input fields
 * @param {KeyboardEvent} event - The keyboard event
 */
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        handleCalculation();
    }
}

/**
 * Prevents invalid numeric input (e.g., multiple decimal points, 'e' notation in unwanted contexts)
 * @param {KeyboardEvent} event - The keyboard event
 */
function handleKeyDown(event) {
    const field = event.target;
    const key = event.key;
    
    // Allow: backspace, delete, tab, escape, enter, arrows
    if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) {
        return;
    }
    
    // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if ((event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(key.toLowerCase())) {
        return;
    }
    
    // Allow: home, end
    if (key === 'Home' || key === 'End') {
        return;
    }
    
    // Allow: minus sign only at start
    if (key === '-' && field.selectionStart === 0 && !field.value.includes('-')) {
        return;
    }
    
    // Allow: decimal point only once
    if (key === '.' && !field.value.includes('.')) {
        return;
    }
    
    // Allow: numbers
    if (key >= '0' && key <= '9') {
        return;
    }
    
    // Prevent all other keys
    event.preventDefault();
}

/**
 * Initialize event listeners
 */
function initializeEventListeners() {
    // Submit button click
    submitBtn.addEventListener('click', handleCalculation);
    
    // Input field changes
    field1.addEventListener('input', handleInputChange);
    field2.addEventListener('input', handleInputChange);
    
    // Enter key press in fields
    field1.addEventListener('keypress', handleKeyPress);
    field2.addEventListener('keypress', handleKeyPress);
    
    // Prevent invalid input
    field1.addEventListener('keydown', handleKeyDown);
    field2.addEventListener('keydown', handleKeyDown);
    
    // Focus first field on page load
    field1.focus();
}

/**
 * Application initialization
 */
function init() {
    // Set up event listeners
    initializeEventListeners();
    
    // Ensure result is hidden on page load
    hideResult();
    
    console.log('Division Calculator initialized successfully');
}

// Initialize the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Expose validation functions for potential future use or debugging
window.DivisionCalculator = {
    validateField,
    validateAllFields,
    calculateDivision,
    isDivisionByZero,
    formatResult
};
