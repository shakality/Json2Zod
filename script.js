/**
 * JSON to Zod Schema Converter Logic
 * 2026 Modern Vanilla JS Implementation
 */

document.addEventListener('DOMContentLoaded', () => {
    const jsonInput = document.getElementById('json-input');
    const zodOutput = document.getElementById('zod-output');
    const convertBtn = document.getElementById('convert-btn');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');
    const errorDisplay = document.getElementById('error-display');

    const jsonToZod = (json) => {
        const parseValue = (val, indent = '') => {
            if (val === null) return 'z.null()';
            if (Array.isArray(val)) {
                if (val.length === 0) return 'z.array(z.any())';
                // For simplicity, we take the first element's type or union if mixed
                // A more robust version would deep merge schemas of all elements
                const firstType = parseValue(val[0], indent);
                return `z.array(${firstType})`;
            }
            if (typeof val === 'object') {
                let res = 'z.object({\n';
                const nextIndent = indent + '  ';
                for (const key in val) {
                    const safeKey = /^[a-z_$][a-z0-9_$]*$/i.test(key) ? key : `"${key}"`;
                    res += `${nextIndent}${safeKey}: ${parseValue(val[key], nextIndent)},\n`;
                }
                res += `${indent}})`;
                return res;
            }
            if (typeof val === 'string') return 'z.string()';
            if (typeof val === 'number') return 'z.number()';
            if (typeof val === 'boolean') return 'z.boolean()';
            return 'z.any()';
        };

        try {
            const obj = JSON.parse(json);
            const schema = parseValue(obj);
            return `import { z } from 'zod';\n\nexport const schema = ${schema};`;
        } catch (e) {
            throw new Error(`Invalid JSON: ${e.message}`);
        }
    };

    const handleConvert = () => {
        const input = jsonInput.value.trim();
        errorDisplay.classList.add('hidden');
        
        if (!input) {
            zodOutput.value = '';
            return;
        }

        try {
            const result = jsonToZod(input);
            zodOutput.value = result;
            // Add a subtle animation effect to the output
            zodOutput.classList.add('ring-2', 'ring-emerald-500/50');
            setTimeout(() => zodOutput.classList.remove('ring-2', 'ring-emerald-500/50'), 1000);
        } catch (e) {
            errorDisplay.textContent = e.message;
            errorDisplay.classList.remove('hidden');
            zodOutput.value = '';
        }
    };

    convertBtn.addEventListener('click', handleConvert);

    copyBtn.addEventListener('click', () => {
        if (!zodOutput.value) return;
        navigator.clipboard.writeText(zodOutput.value).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<span class="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!</span>';
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
            }, 2000);
        });
    });

    clearBtn.addEventListener('click', () => {
        jsonInput.value = '';
        zodOutput.value = '';
        errorDisplay.classList.add('hidden');
    });

    // Real-time conversion with debounce
    let timeout;
    jsonInput.addEventListener('input', () => {
        clearTimeout(timeout);
        timeout = setTimeout(handleConvert, 500);
    });
});
