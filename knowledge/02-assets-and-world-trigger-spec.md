# Workspace Assets & World Trigger (Yuma Kuga) Design Reference

## 1. Existing Assets Inventory (`storage/`)

### Animated Background Loops (6 x 1920x1080, 24fps, 4.011s each)
| File | Location | Time of Day | Visual Character | Size |
| :--- | :--- | :--- | :--- | :--- |
| `Clouds_moving_during_daytime_ebb39d0b_1080p.mp4` | Border HQ (Mikado City) | Day | Crisp blue sky, pixel clouds, daytime residential roofs | 1.10 MB |
| `Clouds_moving_during_daytime_ef39967d_1080p.mp4` | Border HQ (Mikado City) | Sunset | Golden-orange dusk clouds, warm roof highlights | 1.04 MB |
| `Clouds_moving_during_daytime_f6ef2cb1_1080p.mp4` | Border HQ (Mikado City) | Night | Starry indigo sky, glowing BORDER spotlights, warm house windows | 0.85 MB |
| `Editing_building_image_with_clouds_d63f2d67_1080p.mp4` | Tamakoma Branch HQ | Day | Turquoise bay water, bright pixel-anime clouds | 2.36 MB |
| `Editing_building_image_with_clouds_36580b3c_1080p.mp4` | Tamakoma Branch HQ | Sunset | Warm amber/violet sunset sky, shimmering dusk water | 1.86 MB |
| `Editing_building_image_with_clouds_6b285708_1080p.mp4` | Tamakoma Branch HQ | Night | Deep night sky, warm glowing branch lamps and water reflections | 1.65 MB |

### Character Reference Asset
| File | Contents | Technical Limitation |
| :--- | :--- | :--- |
| `Pixel_art_thumbs_up_pose_1eda7cc7.jpg` | Pixel-art Yuma Kuga (white hair, red eyes, `:3` expression, Tamakoma teal jacket, thumbs up) + Replica floating beside + `"fighting!"` speech bubble + pixel sparkles | Static JPEG with solid purple `#a865f4` background; lacks transparency and multi-frame walk/run/nap animation states |

## 2. World Trigger / Yuma Kuga Motif Mapping
- **Character Palette**:
  - Snow-white hair (`#F4F6FA`), crimson eyes (`#D92B3A`), Tamakoma-2 teal jacket (`#1E7F91`), Black Trigger obsidian (`#11131A`) with glowing crimson accent (`#FF3B4E`), Replica violet-purple light (`#A855F7`), Trion cyan (`#38BDF8`).
- **PomoFox -> Pomodoro Yuma Element Translation**:
  - Fox mascot running on ring -> **Pixel Yuma Kuga** (running/sprinting during focus, resting/sitting with `:3` face during break, thumbs-up `"fighting!"` celebration on cycle completion) accompanied by **Replica** orbiting or hovering nearby.
  - Tomato tally icons -> **Trion Cubes** (glowing teal/cyan when earned, dimmed wireframe when pending) or mini **Replica** silhouettes.
  - Background themes -> **Border HQ** and **Tamakoma Branch** with automatic or manual **Day / Sunset / Night** switching (optionally synced to Pomodoro = Day, Short Break = Sunset, Long Break = Night, or real clock time).
  - Top-right badge -> **Tamakoma-2 B-Rank / Trigger Status** indicator (or Quick Scene Switcher) instead of commercial `get pro` paywall.
