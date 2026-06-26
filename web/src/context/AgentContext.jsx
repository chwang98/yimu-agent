import { createContext, useContext, useState } from 'react'

const AgentContext = createContext(null)

export function AgentProvider({ children }) {
  const [agentOpen, setAgentOpen] = useState(false)
  return (
    <AgentContext.Provider value={{ agentOpen, setAgentOpen }}>
      {children}
    </AgentContext.Provider>
  )
}

export function useAgent() {
  return useContext(AgentContext)
}
