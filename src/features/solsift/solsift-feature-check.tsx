import { useMutation, useQuery } from '@tanstack/react-query'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Link } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { Input } from 'heroui-native/input'
import { useState } from 'react'
import { Text, View } from 'react-native'

import { checkToken, fetchExamples, isMintAddress, type CheckResult } from '@/features/solsift/data-access/proxy'
import { historyStore } from '@/features/solsift/data-access/store'
import { SolsiftUiVerdictCard } from '@/features/solsift/ui/solsift-ui-verdict-card'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { formatError } from '@/features/wallet/util/format-error'

// SolSift's one core job: paste a Solana mint address (or pick an example)
// and get a CLEAR / CAUTION / AVOID verdict with open, sourced reasons.
// Checking a token is fully read-only — no wallet is needed for this screen.
export function SolsiftFeatureCheck() {
  const [mint, setMint] = useState('')
  const [result, setResult] = useState<CheckResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [cameraPermission, requestCameraPermission] = useCameraPermissions()

  const examples = useQuery({ queryFn: fetchExamples, queryKey: ['solsift', 'examples'], retry: false })

  const mutation = useMutation({
    mutationFn: checkToken,
    onError: (e) => {
      setResult(null)
      setError(formatError(e))
    },
    onSuccess: (r) => {
      setError(null)
      setResult(r)
      historyStore.add(r)
    },
  })

  const trimmed = mint.trim()
  const canCheck = isMintAddress(trimmed) && !mutation.isPending

  return (
    <ShellUiPage>
      <Card className="gap-3 p-4">
        <Card.Title className="text-xl font-bold">Check a token before you trust it</Card.Title>
        <Card.Description className="leading-relaxed">
          Paste any Solana mint address. SolSift gathers evidence from the CoinGecko API through its server-side proxy,
          cross-checks the mint and freeze authority directly on Solana RPC, and scores it with a fixed, published
          rubric. Read-only: no wallet, no signature, no transaction is needed to check a token.
        </Card.Description>
        <Input
          autoCapitalize="none"
          autoCorrect={false}
          editable={!mutation.isPending}
          onChangeText={setMint}
          placeholder="Solana mint address"
          value={mint}
        />
        {trimmed && !isMintAddress(trimmed) ? (
          <Text className="text-sm">That does not look like a Solana mint address yet.</Text>
        ) : null}
        <Button isDisabled={!canCheck} onPress={() => mutation.mutate(trimmed)}>
          <Button.Label>{mutation.isPending ? 'Checking…' : 'Check token'}</Button.Label>
        </Button>
        <Button
          isDisabled={mutation.isPending}
          onPress={async () => {
            if (scanning) {
              setScanning(false)
              return
            }
            if (!cameraPermission?.granted) {
              const res = await requestCameraPermission()
              if (!res.granted) {
                setError('Camera permission was not granted. You can still paste a mint address instead.')
                return
              }
            }
            setError(null)
            setScanning(true)
          }}
          variant="outline"
        >
          <Button.Label>{scanning ? 'Close scanner' : 'Scan QR code'}</Button.Label>
        </Button>
        {scanning ? (
          <View className="overflow-hidden rounded-2xl">
            <CameraView
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              facing="back"
              onBarcodeScanned={({ data }) => {
                const candidate = (data.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/) ?? [])[0] ?? ''
                if (!isMintAddress(candidate)) {
                  setError('That QR code does not contain a Solana mint address.')
                  return
                }
                setScanning(false)
                setMint(candidate)
                mutation.mutate(candidate)
              }}
              style={{ height: 300, width: '100%' }}
            />
          </View>
        ) : null}
        {error ? <Text className="leading-relaxed">{error}</Text> : null}
      </Card>

      {examples.data ? (
        <Card className="gap-2 p-4">
          <Card.Title className="text-base font-bold">Try an example</Card.Title>
          {examples.data.map((ex) => (
            <Button
              isDisabled={mutation.isPending}
              key={ex.mint}
              onPress={() => {
                setMint(ex.mint)
                mutation.mutate(ex.mint)
              }}
              variant="outline"
            >
              <Button.Label>{ex.label}</Button.Label>
            </Button>
          ))}
        </Card>
      ) : null}

      {result ? <SolsiftUiVerdictCard result={result} /> : null}

      <Link asChild href="/activity">
        <Button variant="outline">
          <Button.Label>Recent checks</Button.Label>
        </Button>
      </Link>
    </ShellUiPage>
  )
}
