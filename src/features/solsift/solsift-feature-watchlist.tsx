import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Input } from 'heroui-native/input'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Text, View } from 'react-native'

import { isMintAddress } from '@/features/solsift/data-access/proxy'
import { unlockStore, watchlistStore, type WatchEntry } from '@/features/solsift/data-access/store'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { executeWalletSignMessage } from '@/features/wallet/util/execute-wallet-sign-message'
import { formatError } from '@/features/wallet/util/format-error'

// The watchlist is the one place SolSift uses a wallet — and only barely:
// 1. Connect through Mobile Wallet Adapter.
// 2. Sign ONE plain-text message (never a transaction). The message proves
//    the connected address is yours; the watchlist is then stored on this
//    device, bound to that address.
// Signing a message cannot move funds, and SolSift never constructs or
// signs a transaction anywhere in the app.
export function SolsiftFeatureWatchlist() {
  const wallet = useMobileWallet()
  const { account, connect, signMessages } = wallet
  const [unlocked, setUnlocked] = useState<string | null>(null)
  const [items, setItems] = useState<WatchEntry[]>([])
  const [mint, setMint] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(() => {
    const stored = unlockStore.get()
    setUnlocked(stored)
    setItems(stored ? watchlistStore.list(stored) : [])
  }, [])

  useFocusEffect(refresh)

  const connectedAddress = account ? String(account.address) : null
  const isUnlocked = !!unlocked && unlocked === connectedAddress

  async function unlock() {
    if (!connectedAddress) return
    setBusy(true)
    setStatus(null)
    try {
      const message = `SolSift watchlist unlock\nAddress: ${connectedAddress}\nTime: ${new Date().toISOString()}\nThis signature only proves this address is yours. It cannot move funds and is not a transaction.`
      await executeWalletSignMessage({ signMessages, text: message })
      unlockStore.set(connectedAddress)
      setStatus('Watchlist unlocked for this address on this device.')
      refresh()
    } catch (e) {
      setStatus(formatError(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ShellUiPage>
      <Card className="gap-3 p-4">
        <Card.Title className="text-xl font-bold">Watchlist</Card.Title>
        <Card.Description className="leading-relaxed">
          Your watchlist lives on this device, bound to your wallet address. To unlock it, connect your wallet and sign
          one plain-text message. That is the only signature SolSift ever asks for — it is not a transaction and cannot
          move funds.
        </Card.Description>

        {!account ? (
          <WalletUiConnectButton connect={connect} size="lg">
            Connect Wallet
          </WalletUiConnectButton>
        ) : !isUnlocked ? (
          <View className="gap-3">
            <Text>
              Connected: {ellipsify(connectedAddress ?? '')}
              {unlocked && unlocked !== connectedAddress
                ? ' (a different address unlocked the watchlist — unlock this one to view it)'
                : ''}
            </Text>
            <Button isDisabled={busy} onPress={unlock}>
              <Button.Label>{busy ? 'Waiting for signature…' : 'Sign message to unlock watchlist'}</Button.Label>
            </Button>
          </View>
        ) : (
          <Text>Unlocked for {ellipsify(connectedAddress ?? '')} on this device.</Text>
        )}
        {status ? <Text className="leading-relaxed">{status}</Text> : null}
      </Card>

      {isUnlocked && unlocked ? (
        <>
          <Card className="gap-3 p-4">
            <Card.Title className="text-base font-bold">Add a mint to watch</Card.Title>
            <Input
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setMint}
              placeholder="Solana mint address"
              value={mint}
            />
            <Button
              isDisabled={!isMintAddress(mint.trim())}
              onPress={() => {
                const m = mint.trim()
                setItems(watchlistStore.add(unlocked, { addedAt: new Date().toISOString(), mint: m, symbol: '' }))
                setMint('')
              }}
            >
              <Button.Label>Add to watchlist</Button.Label>
            </Button>
          </Card>

          {items.length === 0 ? (
            <Card className="p-4">
              <Card.Description>Nothing watched yet. Add a mint above, or check a token first.</Card.Description>
            </Card>
          ) : (
            items.map((e) => (
              <Card className="p-4" key={e.mint}>
                <View className="flex-row items-center justify-between gap-3">
                  <View className="flex-1">
                    <Card.Title className="text-base font-bold">{ellipsify(e.mint)}</Card.Title>
                    <Card.Description>Added {new Date(e.addedAt).toLocaleString()}</Card.Description>
                  </View>
                  <Button onPress={() => setItems(watchlistStore.remove(unlocked, e.mint))} size="sm" variant="outline">
                    <Button.Label>Remove</Button.Label>
                  </Button>
                </View>
              </Card>
            ))
          )}
        </>
      ) : null}
    </ShellUiPage>
  )
}
