import { Card } from 'heroui-native/card'
import { Text, View } from 'react-native'

import type { CheckResult, Verdict } from '@/features/solsift/data-access/proxy'
import { ellipsify } from '@/features/wallet/util/ellipsify'

export const VERDICT_STYLE: Record<Verdict, { bg: string; fg: string; hint: string }> = {
  AVOID: { bg: '#DC2626', fg: '#FFFFFF', hint: 'Serious red flags. Do not buy this token.' },
  CAUTION: { bg: '#D97706', fg: '#FFFFFF', hint: 'Some evidence is missing or worrying. Proceed only with care.' },
  CLEAR: { bg: '#16A34A', fg: '#FFFFFF', hint: 'No red flags found in the evidence below. Not financial advice.' },
}

function fmtUsd(n: number | null | undefined): string {
  if (n == null) return '—'
  return `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: n < 1 ? 6 : 0 })}`
}

export function SolsiftUiVerdictCard({ result }: { result: CheckResult }) {
  const style = VERDICT_STYLE[result.verdict]
  return (
    <Card className="gap-3 p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 gap-0.5">
          <Card.Title className="text-xl font-bold">
            {result.token.name} ({result.token.symbol})
          </Card.Title>
          <Card.Description>{ellipsify(result.mint)}</Card.Description>
        </View>
        <View className="items-center rounded-2xl px-4 py-2" style={{ backgroundColor: style.bg }}>
          <Text className="text-lg font-extrabold" style={{ color: style.fg }}>
            {result.verdict}
          </Text>
          <Text className="text-xs font-bold" style={{ color: style.fg }}>
            {result.score}/100
          </Text>
        </View>
      </View>
      <Text className="leading-relaxed">{style.hint}</Text>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1">
        <Text>Price: {fmtUsd(result.token.priceUsd)}</Text>
        <Text>24h volume: {fmtUsd(result.token.volumeH24)}</Text>
        <Text>Top pool liquidity: {fmtUsd(result.topPool?.reserveUsd)}</Text>
      </View>
      <View className="gap-1.5">
        {result.factors.map((f) => (
          <View className="flex-row gap-2" key={f.label}>
            <Text className="w-10 text-right font-bold" style={{ color: f.pts < 0 ? '#DC2626' : '#16A34A' }}>
              {f.pts > 0 ? `+${f.pts}` : `${f.pts}`}
            </Text>
            <View className="flex-1">
              <Text className="font-semibold">{f.label}</Text>
              <Text className="leading-relaxed">{f.detail}</Text>
              <Text className="text-xs opacity-60">{f.source}</Text>
            </View>
          </View>
        ))}
      </View>
      {result.crossCheck ? (
        <Text className="text-xs leading-relaxed opacity-70">
          On-chain cross-check (Solana RPC): mint authority {result.crossCheck.mintAuthorityRpc ? 'SET' : 'none'},
          freeze authority {result.crossCheck.freezeAuthorityRpc ? 'SET' : 'none'}, decimals{' '}
          {result.crossCheck.decimals}.
        </Text>
      ) : null}
      <Text className="text-xs opacity-60">
        {result.attribution}. Checks run on Solana mainnet. Not financial advice.
      </Text>
    </Card>
  )
}
