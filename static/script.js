
let expression = "";

const expressionBox = document.getElementById("expression");
const resultBox = document.getElementById("result");

function updateDisplay() {
    expressionBox.textContent = expression || "0";
}

function append(value) {
    expression += value;
    updateDisplay();
}

function clearAll() {
    expression = "";
    resultBox.textContent = "0";
    updateDisplay();
}

function deleteLast() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("Factorial requires a whole number from 0 to 170");
    }

    let answer = 1;

    for (let i = 2; i <= n; i++) {
        answer *= i;
    }

    return answer;
}

// Safely calculate arithmetic expressions
function evaluateExpression(input) {
    const tokens = input.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/%()] /g
    );

    if (!tokens) {
        throw new Error("Invalid expression");
    }

    const cleaned = input.replace(/\s/g, "");
    const valid = cleaned.match(
        /^(?:\d+(?:\.\d*)?|\.\d+|[+\-*/%()])+$/
    );

    if (!valid || valid[0] !== cleaned) {
        throw new Error("Invalid characters");
    }

    const values = [];
    const operators = [];

    const precedence = {
        "+": 1,
        "-": 1,
        "*": 2,
        "/": 2,
        "%": 2,
        "u-": 3
    };

    const parts = cleaned.match(
        /(?:\d+(?:\.\d*)?|\.\d+)|[+\-*/%()]/g
    );

    if (!parts) throw new Error("Invalid expression");

    function applyOperator() {
        const op = operators.pop();

        if (op === "u-") {
            if (!values.length) throw new Error("Invalid expression");
            values.push(-values.pop());
            return;
        }

        if (values.length < 2) {
            throw new Error("Invalid expression");
        }

        const b = values.pop();
        const a = values.pop();

        switch (op) {
            case "+":
                values.push(a + b);
                break;
            case "-":
                values.push(a - b);
                break;
            case "*":
                values.push(a * b);
                break;
            case "/":
                if (b === 0) throw new Error("Cannot divide by zero");
                values.push(a / b);
                break;
            case "%":
                if (b === 0) throw new Error("Cannot use zero as modulus");
                values.push(a % b);
                break;
        }
    }

    let previous = "start";

    for (const part of parts) {
        if (/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(part)) {
            if (previous === "number" || previous === ")") {
                throw new Error("Invalid expression");
            }

            values.push(Number(part));
            previous = "number";
        } else if (part === "(") {
            if (previous === "number" || previous === ")") {
                throw new Error("Invalid expression");
            }

            operators.push(part);
            previous = "(";
        } else if (part === ")") {
            if (previous !== "number" && previous !== ")") {
                throw new Error("Invalid expression");
            }

            while (operators.length &&
                   operators[operators.length - 1] !== "(") {
                applyOperator();
            }

            if (!operators.length) {
                throw new Error("Mismatched brackets");
            }

            operators.pop();
            previous = ")";
        } else {
            let op = part;

            if (op === "-" &&
                (previous === "start" || previous === "(" ||
                 previous === "operator")) {
                op = "u-";
            } else if (previous !== "number" && previous !== ")") {
                throw new Error("Invalid expression");
            }

            while (
                operators.length &&
                operators[operators.length - 1] !== "(" &&
                precedence[operators[operators.length - 1]] >= precedence[op]
            ) {
                applyOperator();
            }

            operators.push(op);
            previous = "operator";
        }
    }

    if (previous !== "number" && previous !== ")") {
        throw new Error("Incomplete expression");
    }

    while (operators.length) {
        if (operators[operators.length - 1] === "(") {
            throw new Error("Mismatched brackets");
        }
        applyOperator();
    }

    if (values.length !== 1 || !Number.isFinite(values[0])) {
        throw new Error("Invalid result");
    }

    return values[0];
}

function calculateResult() {
    try {
        if (!expression) return;

        const answer = evaluateExpression(expression);

        resultBox.textContent = Number(answer.toPrecision(12)).toString();

        expression = String(answer);
        updateDisplay();

    } catch (error) {
        resultBox.textContent = error.message;
    }
}

function scientific(operation) {
    try {
        if (!expression) {
            throw new Error("Enter a number first");
        }

        const number = evaluateExpression(expression);
        let answer;

        if (operation === "sqrt") {
            if (number < 0) throw new Error("Invalid square root");
            answer = Math.sqrt(number);
        }

        else if (operation === "square") {
            answer = number ** 2;
        }

        else if (operation === "factorial") {
            answer = factorial(number);
        }

        else if (operation === "variance" ||
                 operation === "standard_deviation") {

            const input = prompt("Enter numbers separated by commas:");

            if (input === null) return;

            const numbers = input.split(",").map(Number);

            if (
                numbers.length < 2 ||
                numbers.some(n => !Number.isFinite(n))
            ) {
                throw new Error("Enter at least two valid numbers");
            }

            const mean = numbers.reduce((a, b) => a + b, 0) /
                         numbers.length;

            const variance = numbers.reduce(
                (sum, n) => sum + (n - mean) ** 2, 0
            ) / (numbers.length - 1);

            answer = operation === "variance"
                ? variance
                : Math.sqrt(variance);
        }

        resultBox.textContent = Number(answer.toPrecision(12)).toString();
        expression = String(answer);
        updateDisplay();

    } catch (error) {
        resultBox.textContent = error.message;
    }
}

updateDisplay();
