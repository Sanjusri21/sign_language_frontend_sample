import React, { useState, useEffect } from "react";
import "./App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMicrophone } from "@fortawesome/free-solid-svg-icons";


function App() {
  const [text, setText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [signs, setSigns] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [chatHistory, setChatHistory] = useState([]);

  // 🔷 Convert text to signs
  const handleConvert = async () => {
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/convert?text=${text}`
      );
      const data = await res.json();

      setSigns(data.signs || []);
      setCurrentIndex(0);

      // Save chat
      setChatHistory((prev) => [
        ...prev,
        { user: text, response: data.signs || [] },
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  // 🔷 Animation Effect
  useEffect(() => {
    if (currentIndex < signs.length - 1) {
      const timer = setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [currentIndex, signs]);

  // 🔷 Save chat history
  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
  }, [chatHistory]);

  // 🔷 Load chat history (only once)
  useEffect(() => {
    const saved = localStorage.getItem("chatHistory");
    if (saved) {
      setChatHistory(JSON.parse(saved));
    }
  }, []);

  // 🔷 Convert YouTube URL to embed
  const getYouTubeEmbedUrl = (url) => {
    let videoId = "";

    if (url.includes("watch?v=")) {
      videoId = url.split("watch?v=")[1].split("&")[0];
    } else if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1].split("?")[0];
    }

    return `https://www.youtube.com/embed/${videoId}`;
  };

  // 🔷 Voice Input
  const startVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setText(transcript);
    };

    recognition.start();
  };

  return (
    <div className="container">
      <h1 className="title">ISL Video + Sign Converter</h1>
      {/* 🔷 Chat History */}
      <div className="chat-box">
        <h3>Chat History</h3>
        {chatHistory.map((chat, index) => (
          <div key={index} className="chat-item">
            <p><b>You:</b> {chat.user}</p>
            <div>
              {chat.response.map((sign, i) => (
                <img
                  key={i}
                  src={`http://127.0.0.1:8000/dataset/${sign}`}
                  width="40"
                  alt={sign}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <br />
      {/* 🔷 Video Input */}
      <input
        type="text"
        placeholder="Paste video URL (mp4 or YouTube)"
        value={videoUrl}
        onChange={(e) => setVideoUrl(e.target.value)}
        className="input-box"
      />

      <br /><br />

      {/* 🔷 Video Display */}
      {videoUrl && (
        <div className="video-container">
          {videoUrl.includes("youtube") || videoUrl.includes("youtu.be") ? (
            <iframe
              width="400"
              height="250"
              src={getYouTubeEmbedUrl(videoUrl)}
              title="YouTube video"
              allowFullScreen
            ></iframe>
          ) : (
            <video width="400" controls>
              <source src={videoUrl} type="video/mp4" />
            </video>
          )}
        </div>
      )}

      {/* 🔷 Text Input */}
      <input
        type="text"
        placeholder="Enter text (e.g., hello123)"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="input-box"
      />

      <br /><br />

      {/* 🔷 Voice Button */}
      <button onClick={startVoiceInput} className="button">
        <FontAwesomeIcon icon={faMicrophone} /> Speak
      </button>

      <br /><br />

      {/* 🔷 Convert Button */}
      <button onClick={handleConvert} className="button">
        Convert to Sign
      </button>

      {/* 🔷 Output */}
      <div className="sign-container">
        {signs.length === 0 ? (
          <p>No output yet</p>
        ) : (
          signs.slice(0, currentIndex + 1).map((sign, index) => (
            <img
              key={index}
              src={`http://127.0.0.1:8000/dataset/${sign}`}
              alt={sign}
              className="sign-image"
            />
          ))
        )}
      </div>
    </div>
  );
}

export default App;