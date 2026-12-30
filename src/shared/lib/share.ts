export async function shareOrDownloadCsv(filename: string, csv: string): Promise<void> {
  const file = new File([csv], filename, { type: 'text/csv' })
  const canShareFiles =
    typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })

  if (canShareFiles && typeof navigator.share === 'function') {
    await navigator.share({ files: [file], title: filename })
    return
  }

  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
