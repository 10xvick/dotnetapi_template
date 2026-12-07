import "./App.css";
import { Settings } from "./components/settings/Settings";
import { Test } from "./components/Test";

function App() {
  return (
    <>
      <header>
        <Settings />
      </header>
      <main>
        <Test />
      </main>
      <footer>{Date.now()}</footer>
    </>
  );
}

export default App;
