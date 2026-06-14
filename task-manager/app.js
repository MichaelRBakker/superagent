// Task Manager - vanilla JS with localStorage and accessible controls
const STORAGE_KEY = 'task_manager.tasks.v1'

const form = document.getElementById('task-form')
const input = document.getElementById('task-input')
const list = document.getElementById('task-list')
const counts = document.getElementById('counts')
const clearBtn = document.getElementById('clear-completed')

let tasks = load()
render()

form.addEventListener('submit', e => {
  e.preventDefault()
  const text = input.value.trim()
  if(!text) return
  const task = { id: Date.now().toString(), text, done: false }
  tasks.unshift(task)
  save()
  render()
  input.value = ''
  input.focus()
})

list.addEventListener('click', e => {
  const deleteBtn = e.target.closest('.delete-btn')
  if(deleteBtn){
    const id = deleteBtn.dataset.id
    removeTask(id)
    return
  }

  const checkbox = e.target.closest('input[type="checkbox"]')
  if(checkbox){
    const id = checkbox.dataset.id
    toggleTask(id)
  }
})

list.addEventListener('keydown', e => {
  // allow Enter/Space on delete buttons
  if((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('delete-btn')){
    e.preventDefault()
    e.target.click()
  }
})

clearBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done)
  save()
  render()
})

function load(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  }catch(err){
    console.error('Failed to load tasks', err)
    return []
  }
}

function save(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

function render(){
  list.innerHTML = ''
  if(tasks.length === 0){
    const el = document.createElement('p')
    el.className = 'sr-only'
    el.textContent = 'No tasks yet.'
    list.appendChild(el)
  }

  tasks.forEach(task => {
    const li = document.createElement('li')
    li.className = 'task-item'
    li.setAttribute('data-id', task.id)

    const left = document.createElement('div')
    left.className = 'task-left'

    const label = document.createElement('label')
    label.style.display = 'flex'
    label.style.alignItems = 'center'
    label.setAttribute('for', `chk-${task.id}`)

    const chk = document.createElement('input')
    chk.type = 'checkbox'
    chk.id = `chk-${task.id}`
    chk.dataset.id = task.id
    chk.checked = task.done
    chk.setAttribute('aria-label', `Mark '${task.text}' completed`)

    const span = document.createElement('span')
    span.className = 'task-title' + (task.done ? ' completed' : '')
    span.textContent = task.text

    label.appendChild(chk)
    label.appendChild(span)

    left.appendChild(label)

    const actions = document.createElement('div')
    actions.className = 'task-actions'

    const del = document.createElement('button')
    del.className = 'delete-btn'
    del.dataset.id = task.id
    del.setAttribute('aria-label', `Delete '${task.text}'`)
    del.textContent = 'Delete'

    actions.appendChild(del)

    li.appendChild(left)
    li.appendChild(actions)

    list.appendChild(li)
  })

  // update counts
  const total = tasks.length
  const remaining = tasks.filter(t => !t.done).length
  counts.textContent = `${remaining} of ${total} tasks remaining`
}

function toggleTask(id){
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
  save()
  render()
}

function removeTask(id){
  const task = tasks.find(t => t.id === id)
  tasks = tasks.filter(t => t.id !== id)
  save()
  render()
}
