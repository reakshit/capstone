import { useState } from 'react';
import GamifiedTaskManager from './GamifiedTaskManager';

export default function App() {
  const [dark, setDark] = useState(false);

  function toggle() {
    setDark(d => {
      document.documentElement.classList.toggle('dark', !d);
      return !d;
    });
  }

  return <GamifiedTaskManager dark={dark} onToggleDark={toggle} />;
}
