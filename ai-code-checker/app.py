from flask import Flask, request, jsonify, render_template
import os
import json
import re
import urllib.request
import urllib.error

app = Flask(__name__)

# Replaced Google Gemini with Groq!
default_api_key = os.environ.get("GROQ_API_KEY", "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")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    code = data.get('code', '')
    
    api_key = data.get('apiKey')
    if not api_key:
        api_key = default_api_key
    
    if not code:
        return jsonify({"error": "No code provided"}), 400
        
    if not api_key:
        return jsonify({"error": "No API Key provided. Please enter your Groq API Key in the settings."}), 400

    try:
        prompt = f"""
You are an expert AI Code Checker and Debugger for students.
Analyze the following code. Identify any errors (syntax, logic, or best practices).

Code to analyze:
```
{code}
```

IMPORTANT: If the code is already perfect and has no errors or significant improvements needed, the "analysis" field should explicitly start with "✅ The code is fine!" followed by a brief confirmation.

Return the response in strictly valid JSON format exactly like the structure below. Do not include markdown code block wrappers around the JSON, just return the raw JSON object literally:
{{
  "analysis": "detailed string explaining what and where the errors are. If the code is perfect, say '✅ The code is fine!'. Use markdown for formatting.",
  "corrected_code": "the complete rewritten code with all errors fixed (or the same code if no changes needed)",
  "explanation": "detailed explanation of how the code works. Use markdown for formatting."
}}
"""
        
        # Directly hitting the Groq API utilizing Llama 3.3 70B
        url = "https://api.groq.com/openai/v1/chat/completions"
        
        payload = {
            "model": "llama-3.3-70b-versatile",
            "messages": [
                {
                    "role": "system",
                    "content": "You are a highly intelligent coding assistant. You must output ONLY valid JSON without any prefix or suffix text."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            # Explicitly force Groq to ONLY generate JSON Object!
            "response_format": {"type": "json_object"} 
        }
        
        req_data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(url, data=req_data, headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        })
        
        try:
            with urllib.request.urlopen(req) as response:
                result_json = json.loads(response.read().decode('utf-8'))
                
                if 'choices' in result_json and len(result_json['choices']) > 0:
                    text_response = result_json['choices'][0]['message']['content']
                    
                    if text_response.strip().startswith("```"):
                        match = re.search(r'```(?:json)?\s*(.*?)\s*```', text_response, re.DOTALL)
                        if match:
                            text_response = match.group(1)
                            
                    parsed_result = json.loads(text_response)
                    return jsonify(parsed_result)
                else:
                    return jsonify({"error": "Invalid response format from Groq API"}), 500
                    
        except urllib.error.HTTPError as e:
            error_body = e.read().decode('utf-8')
            if e.code == 401:
                return jsonify({"error": "Invalid API Key. Please check your Groq API credentials."}), 401
            return jsonify({"error": f"API Error {e.code}: {error_body}"}), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Application starting on http://127.0.0.1:5000 ...")
    app.run(debug=True, port=5000, use_reloader=False)
