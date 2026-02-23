/**
 * Global state for login success power-up animation.
 * Trigger from login page; overlay (in layout) shows animation then navigates to /assets.
 */
export function useLoginPowerUp() {
  const showPowerUp = ref(false)

  function triggerPowerUp() {
    showPowerUp.value = true
  }

  function finishPowerUp() {
    showPowerUp.value = false
  }

  return { showPowerUp, triggerPowerUp, finishPowerUp }
}
