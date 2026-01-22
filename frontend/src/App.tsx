import { createSignal } from 'solid-js'

function App() {
  const [count, setCount] = createSignal(0)

  return (
    <div class="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">astroID</h1>
        <p class="text-gray-500 mb-6">Olympiad Management Platform</p>

        <div class="space-y-4">
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-sm text-gray-600 mb-2">Tailwind CSS is working!</p>
            <div class="flex gap-2">
              <span class="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full">SolidJS</span>
              <span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">Vite</span>
              <span class="px-2 py-1 bg-pink-100 text-pink-700 text-xs rounded-full">Tailwind</span>
            </div>
          </div>

          <button
            onClick={() => setCount((c) => c + 1)}
            class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            Count: {count()}
          </button>

          <div class="grid grid-cols-2 gap-3">
            <div class="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
              <p class="text-2xl font-bold text-green-600">0</p>
              <p class="text-xs text-green-700">Olympiads</p>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
              <p class="text-2xl font-bold text-blue-600">0</p>
              <p class="text-xs text-blue-700">Participants</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
