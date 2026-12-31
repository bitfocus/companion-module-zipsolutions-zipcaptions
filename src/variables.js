export function getVariableDefinitions() {
  return [
    // Connection & Browser / Tab
    { name: "Extension Connection State", variableId: "connection_state" },
    { name: "Zip Captions Tab Open", variableId: "tab_open" },
    { name: "Zip Captions Tab Focused", variableId: "tab_focused" },
    { name: "Active Tab Route", variableId: "tab_route" },
    { name: "Browser Window State", variableId: "window_state" },
    { name: "Window Is Popout", variableId: "is_popout" },

    // Recognition
    { name: "Captioning Status", variableId: "caption_state" },
    { name: "Recognition Error", variableId: "recognition_error" },
    { name: "Recognition Engine", variableId: "recognition_engine" },
    { name: "Spoken Language", variableId: "spoken_language" },
    { name: "Spoken Dialect", variableId: "spoken_dialect" },
    { name: "Audio Input Level (%)", variableId: "audio_level" },
    { name: "Audio Signal Active", variableId: "audio_active" },

    // Captions
    { name: "Last Captioned Word", variableId: "last_word" },
    { name: "Last Translated Word", variableId: "last_translated_word" },
    { name: "Live Caption Text", variableId: "live_text" },
    {
      name: "Live Translated Caption Text",
      variableId: "live_translated_text",
    },
    { name: "Last Finalized Caption Line", variableId: "last_line" },
    {
      name: "Last Finalized Translated Line",
      variableId: "last_translated_line",
    },

    // Translation
    { name: "Translation Enabled", variableId: "translation_enabled" },
    { name: "Translation Display Mode", variableId: "translation_mode" },
    { name: "Translation Target Language", variableId: "target_language" },
    { name: "Split View Orientation", variableId: "split_orientation" },
    { name: "Split Pane Order", variableId: "pane_order" },
    {
      name: "Translation Model Status",
      variableId: "translation_model_status",
    },
    {
      name: "Translation Model Download Progress (%)",
      variableId: "translation_download_progress",
    },

    // Document PiP & Fullscreen
    { name: "Document PiP Supported", variableId: "pip_supported" },
    { name: "Document PiP Active", variableId: "pip_active" },
    { name: "Document PiP Content Mode", variableId: "pip_content" },
    { name: "Document PiP Shortcut Key", variableId: "toggle_pip_shortcut" },
    { name: "DOM Fullscreen Active", variableId: "fullscreen_active" },

    // Display & Layout
    { name: "Caption Text Size", variableId: "text_size" },
    { name: "Caption Line Height", variableId: "line_height" },
    { name: "Render History Lines", variableId: "render_history" },
    { name: "Text Flow Direction", variableId: "text_flow" },
    { name: "Theme", variableId: "theme" },
    { name: "Font Family", variableId: "font_family" },
    { name: "Keyboard Shortcuts Enabled", variableId: "shortcuts_enabled" },

    // OBS & Broadcast
    { name: "OBS Connection Status", variableId: "obs_status" },
    { name: "OBS Caption Feed", variableId: "obs_feed" },
    { name: "Broadcast Active", variableId: "broadcast_active" },
    { name: "Broadcast Room ID", variableId: "broadcast_room_id" },
    { name: "Broadcast Join Code", variableId: "broadcast_join_code" },
    { name: "Broadcast Connected Viewers", variableId: "broadcast_viewers" },
    { name: "Transcription Enabled", variableId: "transcription_enabled" },
  ];
}
