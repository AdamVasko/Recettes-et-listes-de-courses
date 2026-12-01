import { useEffect, useState } from 'react'

export default function App() {
  const [message, setMessage] = useState('Vérification de l’API…')

  useEffect(() => {
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('Erreur API')
        return response.json()
      })
      .then(({ status }) => {
        setMessage(status === 'ok' ? 'API connectée' : 'Statut inattendu')
      })
      .catch(() => setMessage('API inaccessible'))
  }, [])

  return (
    <main>
      <h1>Recettes et listes de courses</h1>
      <p>{message}</p>
    </main>
  )
}