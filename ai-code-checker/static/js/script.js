document.addEventListener('DOMContentLoaded', () => {
    // Collect DOM Elements
    // Collect DOM Elements
    
    const analyzeBtn = document.getElementById('analyzeBtn');
    const languageSelect = document.getElementById('languageSelect');
    
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    const emptyState = document.getElementById('emptyState');
    const loadingState = document.getElementById('loadingState');
    
    const analysisContent = document.getElementById('analysisContent');
    const explanationContent = document.getElementById('explanationContent');
    const copyBtn = document.getElementById('copyBtn');

    // Initialize Monaco-like CodeMirror for Code Input
    const sourceEditor = CodeMirror.fromTextArea(document.getElementById('codeEditor'), {
        mode: 'python',
        theme: 'dracula',
        lineNumbers: true,
        autoCloseBrackets: true,
        matchBrackets: true,
        indentUnit: 4,
        viewportMargin: Infinity
    });
    
    // Provide a default problematic script to help the student test it
    sourceEditor.setValue(`def calculate_average(numbers):
    sum = 0
    # Error 1: Missing colon
    for n in numbers
        sum += n
    
    # Error 2: Potential divide by zero if list is empty
    return sum / len(numbers)

# Test the function
nums = [10, 20, 30]
# Error 3: Cannot concatenate string to integer output directly
print("Average is:" + calculate_average(nums))`);

    // Initialize CodeMirror for Read-Only Fixed Output Result
    const resultEditor = CodeMirror.fromTextArea(document.getElementById('resultEditor'), {
        mode: 'python',
        theme: 'dracula',
        lineNumbers: true,
        readOnly: true,
        viewportMargin: Infinity
    });

    // Language Dropdown Listener
    languageSelect.addEventListener('change', (e) => {
        let mode = 'python';
        if (e.target.value === 'javascript') mode = 'javascript';
        if (e.target.value === 'java' || e.target.value === 'cpp') mode = 'text/x-c++src';
        
        sourceEditor.setOption('mode', mode);
        resultEditor.setOption('mode', mode);
    });

    // Settings logic removed for deployment

    // Tab Interface Logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active status
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            // Add active status to current select
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-tab');
            document.getElementById(targetId).classList.add('active');
            
            // Re-render CodeMirror spacing if the code tab is exposed!
            // Important for correct height calculation.
            if (targetId === 'corrected') {
                setTimeout(() => resultEditor.refresh(), 10);
            }
        });
    });

    // Trigger Code Analysis flow
    analyzeBtn.addEventListener('click', async () => {
        const code = sourceEditor.getValue().trim();
        if (!code) {
            alert('Your codebase is completely empty. Please enter your code to analyze.');
            return;
        }



        // Set UI to Loading state
        emptyState.classList.remove('active');
        tabPanes.forEach(p => p.classList.remove('active'));
        loadingState.classList.add('active');
        
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = 'Analyzing Complexities...';
        analyzeBtn.classList.remove('pulse-glow');

        try {
            // Talk to Python Backend
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ code })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'The server encountered an error processing the script');
            }

            // Convert Markdown AI feedback into polished HTML syntax!
            analysisContent.innerHTML = marked.parse(data.analysis || 'No analysis available.');
            explanationContent.innerHTML = marked.parse(data.explanation || 'No explanation available.');
            resultEditor.setValue(data.corrected_code || '# Code correction could not be generated.');

            // Success Transition: Disable Loader, Reveal Tabs
            loadingState.classList.remove('active');
            tabBtns[0].click(); // Simulate click on the 'Analysis' tab

        } catch (error) {
            alert('Debug Check Failed: ' + error.message);
            loadingState.classList.remove('active');
            emptyState.classList.add('active'); // revert to initial
        } finally {
            // Return button logic
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h4l3-9 5 18 3-9h5"></path></svg> Analyze Code';
            analyzeBtn.classList.add('pulse-glow');
        }
    });

    // Copy to clipboard snippet functionality
    copyBtn.addEventListener('click', () => {
        const code = resultEditor.getValue();
        if (code) {
            navigator.clipboard.writeText(code).then(() => {
                const originalHTML = copyBtn.innerHTML;
                // Swap icon briefly for a success tick checkmark
                copyBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#10b981" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>';
                setTimeout(() => {
                    copyBtn.innerHTML = originalHTML;
                }, 2000);
            });
        }
    });
});
