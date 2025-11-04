import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function updateReadme() {
  const readmePath = path.join(__dirname, '..', 'README.md')
  const leaderboardMdPath = path.join(__dirname, '..', 'leaderboard.md')
  
  if (!fs.existsSync(readmePath)) {
    console.error('❌ README.md not found!')
    return
  }
  
  if (!fs.existsSync(leaderboardMdPath)) {
    console.error('❌ leaderboard.md not found!')
    return
  }
  
  const readme = fs.readFileSync(readmePath, 'utf8')
  const leaderboardContent = fs.readFileSync(leaderboardMdPath, 'utf8')
  
  const startMarker = '<!-- leaderboard:start -->'
  const endMarker = '<!-- leaderboard:end -->'
  
  const startIndex = readme.indexOf(startMarker)
  const endIndex = readme.indexOf(endMarker)
  
  if (startIndex === -1 || endIndex === -1) {
    console.error('❌ Leaderboard markers not found in README.md')
    return
  }
  
  const before = readme.substring(0, startIndex + startMarker.length)
  const after = readme.substring(endIndex)
  
  const updatedReadme = `${before}\n${leaderboardContent}\n${after}`
  
  fs.writeFileSync(readmePath, updatedReadme, 'utf8')
  console.log('✅ README.md updated with leaderboard content')
}

updateReadme()
