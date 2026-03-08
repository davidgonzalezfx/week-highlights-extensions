export async function getActiveTabInfo(): Promise<{ title: string; url: string }> {
  try {
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      return { title: '', url: '' }
    }
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
    if (!tabs.length) return { title: '', url: '' }
    return {
      title: tabs[0].title ?? '',
      url: tabs[0].url ?? '',
    }
  } catch {
    return { title: '', url: '' }
  }
}

export function openManagePage(): void {
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.runtime) {
    chrome.tabs.create({ url: chrome.runtime.getURL('src/manage/index.html') })
  }
}
