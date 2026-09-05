import { useState } from "react";
import axios from "axios";

function App() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!question) return;

    try {
      setLoading(true);

      const response = await axios.get(
        `http://localhost:9000/ai?question=${encodeURIComponent(question)}`,
        {
          withCredentials: true
        }
      );

      setAnswer(response.data);
    } catch (error) {
      console.log(error);
      setAnswer("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>AI App</h1>

      <input
        type="text"
        placeholder="Ask a question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <button onClick={askAI}>
        {loading ? "Loading..." : "Ask"}
      </button>

      <h2>Answer:</h2>
      <p>{answer}</p>
    </div>
  );
}

export default App;