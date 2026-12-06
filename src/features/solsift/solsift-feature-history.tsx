import { Button } from 'heroui-native/button'
import { Card } from 'heroui-native/card'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Text, View } from 'react-native'

import { historyStore, type HistoryEntry } from '@/features/solsift/data-access/store'
import { VERDICT_STYLE } from '@/features/solsift/ui/solsift-ui-verdict-card'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ellipsify } from '@/features/wallet/util/ellipsify'

// Recent checks, stored on this device only.
export function SolsiftFeatureHistory() {
  const [items, setItems] = useState<HistoryEntry[]>([])

  useFocusEffect(
    useCallback(() => {
      setItems(historyStore.list())
    }, []),
  )

  return (
    <ShellUiPage>
      {items.length === 0 ? (
        <Card className="gap-2 p-4">
          <Card.Title className="text-lg font-bold">No checks yet</Card.Title>
          <Card.Description className="leading-relaxed">
            Tokens you check on the Check tab will appear here, newest first. History is stored only on this device.
          </Card.Description>
        </Card>
      ) : (
        <>
          {items.map((e) => {
            const style = VERDICT_STYLE[e.verdict]
            return (
              <Card className="p-4" key={e.mint}>
                <View className="flex-row items-center justify-between gap-3">
                  <View className="flex-1">
                    <Card.Title className="text-base font-bold">
                      {e.name} ({e.symbol})
                    </Card.Title>
                    <Card.Description>
                      {ellipsify(e.mint)} · {new Date(e.at).toLocaleString()}
                    </Card.Description>
                  </View>
                  <View className="items-center rounded-xl px-3 py-1.5" style={{ backgroundColor: style.bg }}>
                    <Text className="text-sm font-extrabold" style={{ color: style.fg }}>
                      {e.verdict} {e.score}
                    </Text>
                  </View>
                </View>
              </Card>
            )
          })}
          <Button
            onPress={() => {
              historyStore.clear()
              setItems([])
            }}
            variant="outline"
          >
            <Button.Label>Clear history</Button.Label>
          </Button>
        </>
      )}
    </ShellUiPage>
  )
}
