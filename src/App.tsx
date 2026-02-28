import { GameCanvas } from './app/GameCanvas';
import { Hud } from './app/Hud';
import { InputController } from './app/InputController';

function App() {
  return (
    <div className="app-root">
      <InputController />
      <GameCanvas />
      <Hud />
    </div>
  );
}

export default App;
