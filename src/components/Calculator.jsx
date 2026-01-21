import { X, Delete } from 'lucide-react';
import { useState } from 'react';

const Calculator = ({ onClose }) => {
    const [display, setDisplay] = useState('0');
    const [previousValue, setPreviousValue] = useState(null);
    const [operation, setOperation] = useState(null);
    const [waitingForOperand, setWaitingForOperand] = useState(false);

    const inputDigit = (digit) => {
        if (waitingForOperand) {
            setDisplay(String(digit));
            setWaitingForOperand(false);
        } else {
            setDisplay(display === '0' ? String(digit) : display + digit);
        }
    };

    const inputDecimal = () => {
        if (waitingForOperand) {
            setDisplay('0.');
            setWaitingForOperand(false);
        } else if (display.indexOf('.') === -1) {
            setDisplay(display + '.');
        }
    };

    const clear = () => {
        setDisplay('0');
        setPreviousValue(null);
        setOperation(null);
        setWaitingForOperand(false);
    };

    const performOperation = (nextOperation) => {
        const inputValue = parseFloat(display);

        if (previousValue === null) {
            setPreviousValue(inputValue);
        } else if (operation) {
            const currentValue = previousValue || 0;
            const newValue = calculate(currentValue, inputValue, operation);

            setDisplay(String(newValue));
            setPreviousValue(newValue);
        }

        setWaitingForOperand(true);
        setOperation(nextOperation);
    };

    const calculate = (firstValue, secondValue, operation) => {
        switch (operation) {
            case '+':
                return firstValue + secondValue;
            case '-':
                return firstValue - secondValue;
            case '×':
                return firstValue * secondValue;
            case '÷':
                return firstValue / secondValue;
            case '%':
                return firstValue % secondValue;
            default:
                return secondValue;
        }
    };

    const handleEquals = () => {
        const inputValue = parseFloat(display);

        if (previousValue !== null && operation) {
            const newValue = calculate(previousValue, inputValue, operation);
            setDisplay(String(newValue));
            setPreviousValue(null);
            setOperation(null);
            setWaitingForOperand(true);
        }
    };

    const handleBackspace = () => {
        if (display.length > 1) {
            setDisplay(display.slice(0, -1));
        } else {
            setDisplay('0');
        }
    };

    const Button = ({ children, onClick, className = '', variant = 'default' }) => {
        const baseClass = 'h-14 rounded-lg font-semibold text-lg transition-all active:scale-95';
        const variants = {
            default: 'bg-gray-100 hover:bg-gray-200 text-gray-800',
            operator: 'bg-blue-500 hover:bg-blue-600 text-white',
            equals: 'bg-green-500 hover:bg-green-600 text-white',
            clear: 'bg-red-500 hover:bg-red-600 text-white'
        };

        return (
            <button
                onClick={onClick}
                className={`${baseClass} ${variants[variant]} ${className}`}
            >
                {children}
            </button>
        );
    };

    return (
        <div className="fixed bottom-4 right-4 z-50 animate-scale-in">
            <div className="bg-white rounded-2xl shadow-2xl border-2 border-gray-200 w-80 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex items-center justify-between">
                    <h3 className="text-white font-bold text-lg flex items-center gap-2">
                        🧮 Calculator
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-white hover:bg-white/20 p-1 rounded-lg transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Display */}
                <div className="bg-gray-900 p-6">
                    <div className="text-right">
                        {operation && (
                            <div className="text-gray-400 text-sm mb-1">
                                {previousValue} {operation}
                            </div>
                        )}
                        <div className="text-white text-4xl font-mono font-bold truncate">
                            {display}
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="p-4 bg-gray-50">
                    <div className="grid grid-cols-4 gap-2">
                        {/* Row 1 */}
                        <Button variant="clear" onClick={clear}>C</Button>
                        <Button onClick={handleBackspace}>
                            <Delete className="w-5 h-5 mx-auto" />
                        </Button>
                        <Button variant="operator" onClick={() => performOperation('%')}>%</Button>
                        <Button variant="operator" onClick={() => performOperation('÷')}>÷</Button>

                        {/* Row 2 */}
                        <Button onClick={() => inputDigit(7)}>7</Button>
                        <Button onClick={() => inputDigit(8)}>8</Button>
                        <Button onClick={() => inputDigit(9)}>9</Button>
                        <Button variant="operator" onClick={() => performOperation('×')}>×</Button>

                        {/* Row 3 */}
                        <Button onClick={() => inputDigit(4)}>4</Button>
                        <Button onClick={() => inputDigit(5)}>5</Button>
                        <Button onClick={() => inputDigit(6)}>6</Button>
                        <Button variant="operator" onClick={() => performOperation('-')}>−</Button>

                        {/* Row 4 */}
                        <Button onClick={() => inputDigit(1)}>1</Button>
                        <Button onClick={() => inputDigit(2)}>2</Button>
                        <Button onClick={() => inputDigit(3)}>3</Button>
                        <Button variant="operator" onClick={() => performOperation('+')}>+</Button>

                        {/* Row 5 */}
                        <Button onClick={() => inputDigit(0)} className="col-span-2">0</Button>
                        <Button onClick={inputDecimal}>.</Button>
                        <Button variant="equals" onClick={handleEquals}>=</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Calculator;
