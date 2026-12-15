import { useEffect } from "react";
import { AddExpenseButton } from "../../components/AddExpenseButton";
import { useState } from "react";

export function HomeBody() {
  const [message, setMessage] = useState('Loading...');

  useEffect(() => {
    fetch('http://localhost:3000/api/v1/pages/home', {
      credentials: 'include',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.text(); // Parses plain text sent via res.send()
      })
      .then((data) => setMessage(data))
      .catch((error) => {
        console.error('Fetch error:', error);
        setMessage('Failed to load message.');
      });
  }, []);

  return (
    <div className="flex-1 relative pl-3 pr-3 text-amber-50">
      {message}
      <AddExpenseButton />
    </div>
  );
}
