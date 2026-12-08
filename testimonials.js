const testimonialGrid = document.querySelector('[data-testimonials]')
if (testimonialGrid) {
  const tabs = Array.from(testimonialGrid.querySelectorAll('[role="tab"]'))
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
  let activeIndex = 0

  function selectTestimonial(index) {
    if (index === activeIndex) return
    for (const position of [activeIndex, index]) {
      const active = position === index
      tabs[position].setAttribute('aria-selected', String(active))
      tabs[position].tabIndex = active ? 0 : -1
      panels[position].classList.toggle('is-active', active)
      panels[position].setAttribute('aria-hidden', String(!active))
      panels[position].inert = !active
      panels[position].tabIndex = active ? 0 : -1
    }
    activeIndex = index
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTestimonial(index))
    tab.addEventListener('keydown', event => {
      const nextIndex = {
        ArrowDown: (index + 1) % tabs.length,
        ArrowUp: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key]
      if (nextIndex === undefined) return
      event.preventDefault()
      selectTestimonial(nextIndex)
      tabs[nextIndex].focus()
    })
  })
}
