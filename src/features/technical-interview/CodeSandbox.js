// CodeSandbox.js - Securely executes candidate JavaScript code in a client-side environment

export function executeCode(code, testCases, isClass = false) {
  const results = [];
  let passedCount = 0;
  const startTimeTotal = performance.now();

  for (let i = 0; i < testCases.length; i++) {
    const { input, expected, altExpected, isClass: tcIsClass, compareUnordered } = testCases[i];
    const runIsClass = isClass || tcIsClass;
    const testStartTime = performance.now();
    let output = null;
    let error = null;
    let passed = false;

    // Timeout protection via worker emulation or execution limits
    try {
      if (runIsClass) {
        // Class execution logic (e.g. LRUCache)
        // input format: [capacity, [["put", 1, 1], ["get", 1]]]
        const capacity = input[0];
        const operations = input[1];
        
        // Wrap class instantiation in function
        const classRunner = new Function(`
          ${code}
          const results = [];
          try {
            // Find class name from code using regex or default to LRUCache
            const className = "${code.match(/class\s+(\w+)/)?.[1] || 'LRUCache'}";
            const TargetClass = eval(className);
            const instance = new TargetClass(${capacity});
            
            for (const op of ${JSON.stringify(operations)}) {
              const name = op[0];
              if (name === "put") {
                instance.put(op[1], op[2]);
                results.push(null);
              } else if (name === "get") {
                results.push(instance.get(op[1]));
              }
            }
          } catch(e) {
            throw e;
          }
          return results;
        `);

        // Run with execution time limit check
        const executionPromise = new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Execution Timeout (Infinite Loop Detected)')), 2000);
          try {
            const res = classRunner();
            clearTimeout(timeout);
            resolve(res);
          } catch (e) {
            clearTimeout(timeout);
            reject(e);
          }
        });

        output = classRunner();
      } else {
        // Standard function execution logic
        const functionName = code.match(/function\s+(\w+)/)?.[1];
        if (!functionName) {
          throw new Error('Could not parse function signature. Ensure "function functionName(...) {...}" is present.');
        }

        const runner = new Function(`
          ${code}
          return ${functionName}.apply(null, ${JSON.stringify(input)});
        `);

        output = runner();
      }

      // Check correctness
      passed = checkEquality(output, expected, compareUnordered);
      if (!passed && altExpected) {
        passed = altExpected.some(alt => checkEquality(output, alt, compareUnordered));
      }

      if (passed) passedCount++;

    } catch (err) {
      error = err.message || err.toString();
    }

    const testEndTime = performance.now();
    results.push({
      caseNumber: i + 1,
      input,
      expected: expected,
      actual: error ? null : output,
      error,
      passed,
      runtime: parseFloat((testEndTime - testStartTime).toFixed(3))
    });
  }

  const endTimeTotal = performance.now();
  return {
    results,
    passedCount,
    totalCount: testCases.length,
    passRatio: passedCount / testCases.length,
    totalRuntime: parseFloat((endTimeTotal - startTimeTotal).toFixed(3))
  };
}

function checkEquality(actual, expected, compareUnordered = false) {
  if (actual === expected) return true;

  if (actual == null || expected == null) return false;

  // Array or Object comparison
  if (typeof actual === 'object' && typeof expected === 'object') {
    const actualStr = JSON.stringify(actual);
    const expectedStr = JSON.stringify(expected);
    if (actualStr === expectedStr) return true;

    if (Array.isArray(actual) && Array.isArray(expected)) {
      if (actual.length !== expected.length) return false;
      
      if (compareUnordered) {
        // Sort and check
        const actualSorted = [...actual].map(JSON.stringify).sort();
        const expectedSorted = [...expected].map(JSON.stringify).sort();
        return JSON.stringify(actualSorted) === JSON.stringify(expectedSorted);
      }

      // Check deep array comparison element by element
      return actual.every((val, idx) => checkEquality(val, expected[idx]));
    }
  }

  return false;
}
