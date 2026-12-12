import { useState, useRef, useEffect } from 'react'
import './App.css';
function App() {
  const [inputText, setInputText] = useState("")
  const [tasks, setTasks] = useState(() => {
    return JSON.parse(localStorage.getItem("tasks")) || []
  })
  const [tabs, setTabs] = useState(() => {
    return JSON.parse(localStorage.getItem("tabs")) || [{ text: "New Tab", id: 0 }]
  })
  const [tabId, setTabId] = useState(() => {
    return Number(localStorage.getItem("tabId")) || 1
  })
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("activeTab") || 0
  })
  const [renameTab, setRenameTab] = useState(null)
  const inputRef = useRef(null)

  function addTab() {
    setTabs(prevTabs => {
      let newTab = {
        id: tabId,
        text: "New Tab"
      };
      return [...prevTabs, newTab]
    })
    setTabId(tId => tId + 1)
  }

  function addTask(event) {
    event.preventDefault()
    if (inputText == "") return;
    let newTask = {
      name: inputText,
      editedName: '',
      isCrossed: false,
      isBeingEdited: false,
      tabId: activeTab,
      id: Date.now()
    }
    setInputText("")
    setTasks(prevTasks => {
      let nextTasks = [...prevTasks, newTask]
      console.log(nextTasks)
      return nextTasks
    })
  }

  function removeTask(id) {
    setTasks(prevTasks => {
      return prevTasks.filter(task => task.id !== id)
    })
  }

  function removeTab(RemoveId, index, event) {
    event.stopPropagation() //останавливает распространение, чтобы нажатие действовало только на  <span>&times</span>
    const nextTabs = tabs.filter(tab => tab.id !== RemoveId)
    setTabs(nextTabs)
    const nextTasks = tasks.filter(task => task.tabId !== RemoveId)
    setTasks(nextTasks)

    if (RemoveId === activeTab) {
      const nextActiveTab = nextTabs[index - 1] || nextTabs.at(0)
      setActiveTab(nextActiveTab?.id)
    }
  }

  function clickForCross(id) {
    setTasks(prevTasks =>
      prevTasks.map((task, i) =>
        task.id === id ? { ...task, isCrossed: !task.isCrossed } : task //если индекс текущей задачи совпдает с индксом нажатой задачи то меням isCrossed на противоположный
      )
    )
  }

  function changeTaskName(text, id) {
    setTasks(prevTasks =>
      prevTasks.map((task) => task.id === id ? { ...task, name: text } : task
      )
    )
  }

  function editTask(id) {
    setTasks(prevTasks =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, isBeingEdited: !task.isBeingEdited } : task
      )
    )
  }

  function changeTabName(text) {
    console.log(text)
    setTabs(prevTabs =>
      prevTabs.map((tab) =>
        tab.id === renameTab ? { ...tab, text: text } : tab
      )
    )
  }

  useEffect(() => {
    const handleClick = (event) => {
      if (!inputRef.current?.contains(event.target)) {
        setRenameTab(null)
      }
    }
    document.addEventListener('click', handleClick)
  }, [])

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks))
    localStorage.setItem("tabs", JSON.stringify(tabs))
    localStorage.setItem("activeTab", activeTab)
    localStorage.setItem("tabId", tabId)
  }, [tasks, tabs, activeTab, tabId])

  return (
    <>
      <form action="" onSubmit={(event) => addTask(event)}>
        <div className='cont'>
          <h1>ToDo App {tasks.length}</h1>
          <div className="firstButton">
            <button className="tab-b" type='button' onClick={addTab}>+Tab</button>
            {
              tabs.map((tab, index) => (
                <div key={tab.id} className="tabAll" id={tab.id == activeTab ? 'active' : ''} onClick={() => setActiveTab(tab.id)} onDoubleClick={() => setRenameTab(tab.id)} type='button'>{renameTab == tab.id ? <input ref={inputRef} type="text" id='renameInput' value={tab.text} onChange={(event) => changeTabName(event.target.value)} /> : tab.text}
                  {tabs.length > 1 && <span className='cross' onClick={(event) => removeTab(tab.id, index, event)}>
                    &times;
                  </span>}
                </div>
              ))
            }
          </div>
          <ul>
            {
              tasks.filter(t => t.tabId === activeTab).map((t, index) => {
                return (
                  <li key={t.id}>
                    {
                      t.isBeingEdited ?
                        <input type="text" id='editInput' value={t.name} onChange={(event) => changeTaskName(event.target.value, t.id)} />
                        :
                        <p onClick={() => clickForCross(t.id)}
                          style={{ textDecoration: t.isCrossed ? 'line-through' : 'none', cursor: 'default' }} //если есть то isTaskCrossed = true и срабатывает условие
                        >{index + 1}. {t.name}</p>
                    }
                    <div className='buttonsUl'>
                      <button type='button' onClick={() => editTask(t.id)}>
                        {t.isBeingEdited ? '✅' : '🖊️'}</button>
                      <button type='button' onClick={() => removeTask(t.id)}>🗑️</button>
                    </div>
                  </li>
                )
              })
            }
          </ul>
          <div className='inputButtons'>
            <input type="text" value={inputText} onInput={(event) => setInputText(event.target.value)} />
            <button className='lastButtons' type='submit'>📌</button>
            <button className='lastButtons' type='button' onClick={() => setTasks((prevTasks) => prevTasks.filter(t => t.tabId !== activeTab))}>💣</button>
          </div>
        </div>
      </form>
    </>
  )
}

export default App
