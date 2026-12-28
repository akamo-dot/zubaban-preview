# 効果音を差し替える
同じフォルダに録音を置き、index.json に登録します。ファイル名は英数字、ハイフン、下線と拡張子を使います。例は次の通りです。

    {
      "wet": ["wet-1.wav", "wet-2.wav", "wet-3.wav"],
      "click": ["click.wav"]
    }

素材キーは wet / crisp / soft / hard / hollow / ceramic / wood / straw / metal / stone / snow / rubber。動作キーは draw / click / scrape / rubble / boom / hit / miss / cue / chop / glass / thud。各1〜5個まで。録音は短く、先頭の無音を切ってください。素材音は連続で同じ音にならないように選びます。
差し替え時には sw.js の版も更新します。登録のない音や、読み込み・デコードが間に合わない場合は合成音が鳴ります。

## Recorded effects for normal play

- edge1.wav, edge2.wav, edge3.wav — [Sword Swings](https://freesound.org/people/SamsterBirdies/sounds/353708/) by SamsterBirdies, CC0. Excerpts layered, downmixed, rate adjusted and normalized.
- shatter.wav — [Glass Shatter](https://freesound.org/people/JustInvoke/sounds/446137/) by JustInvoke, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Downmixed, trimmed and layered at different speeds with delayed shard tails and peak normalization. Attribution is also visible in settings.

- saya.wav — [Katana sheath](https://freesound.org/people/Scottrex05/sounds/593485/) by Scottrex05, CC0, layered with [katana](https://freesound.org/people/Halleck/sounds/19334/) by Halleck, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Freesound HQ previews, excerpted, mixed to mono, time and pitch adjusted, level normalized. Attribution also appears in settings.
