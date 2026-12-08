import { FC, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getShareUrl } from '@/utils/share.ts'
import { Input } from '@/components/ui/input.tsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog.tsx'

// How long the copy button confirms the copy
const COPIED_DURATION = 4000

interface ShareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Copies the text with the clipboard API, or - where it is missing, e.g. outside a secure context - by
// selecting it in the input and the copy command.
async function copyText(text: string, input: HTMLInputElement | null) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  input?.select()
  if (!document.execCommand('copy')) throw new Error('Copying the share link failed')
}

const ShareDialog: FC<ShareDialogProps> = ({ open, onOpenChange }) => {
  const { t } = useTranslation()
  const [link, setLink] = useState('')
  const [isCopied, setIsCopied] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const copiedTimer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(copiedTimer.current), [])

  async function generate() {
    try {
      setLink(await getShareUrl())
    } catch (err) {
      // the panels are not loaded yet - there is nothing to share
      console.error(err)
      setLink('')
    }
  }

  async function copyLink() {
    try {
      await copyText(link, inputRef.current)
      setIsCopied(true)
      window.clearTimeout(copiedTimer.current)
      copiedTimer.current = window.setTimeout(() => setIsCopied(false), COPIED_DURATION)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      modal={true}
    >
      <DialogContent onOpenAutoFocus={generate} aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{ t('share_this_view') }</DialogTitle>
        </DialogHeader>
        <div className="flex gap-2">
          <Input ref={inputRef} value={link} readOnly aria-label={t('share_this_view')} data-cy="share-link" />
          <Button variant={isCopied ? 'success' : 'default'} onClick={copyLink} disabled={!link}>
            { isCopied ? <Check /> : <Copy /> }
            { isCopied ? t('copied') : t('copy_link') }
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ShareDialog
