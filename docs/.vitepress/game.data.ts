// The one place pages and the builder get game data from. Re-runs when data/*.yaml changes.
import { defineLoader } from 'vitepress'
import { DATA_DIR, loadGame, renderGame, type GameData } from '../../lib/load'

declare const data: GameData
export { data }

export default defineLoader({
  watch: [DATA_DIR.replace(/\\/g, '/') + '/**/*.yaml'],
  load(): GameData {
    return renderGame(loadGame())
  },
})
