class MusicPlayer {
    constructor() {
        // Initialize with local songs from your music folder
        this.localSongs = [
            {
                title: "Local Song 1",
                artist: "Local Artist",
                album: "Local Album",
                duration: "3:45",
                cover: "https://picsum.photos/seed/local1/300/300.jpg",
                audioUrl: "music/song1.mp3" // Update with your actual file paths
            },
            {
                title: "Local Song 2", 
                artist: "Local Artist",
                album: "Local Album",
                duration: "4:20",
                cover: "https://picsum.photos/seed/local2/300/300.jpg",
                audioUrl: "music/song2.mp3" // Update with your actual file paths
            },
            {
                title: "Local Song 3",
                artist: "Local Artist", 
                album: "Local Album",
                duration: "2:55",
                cover: "https://picsum.photos/seed/local3/300/300.jpg",
                audioUrl: "music/song3.mp3" // Update with your actual file paths
            }
        ];
        
        this.songs = [...this.localSongs];
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.currentTime = 0;
        this.duration = 0;
        this.volume = 0.7;
        this.isShuffled = false;
        this.isRepeating = false;
        
        // Settings properties
        this.autoPlayNext = false;
        this.showNotifications = true;
        this.crossfade = false;
        this.currentTheme = 'default';
        
        // Audio element
        this.audio = new Audio();
        this.audio.preload = 'metadata';
        
        this.customPlaylists = this.customPlaylists || [
            {
                name: "My Favorites",
                songs: [],
                id: 'playlist-favorites',
                color: '#e74c3c'
            },
            {
                name: "Workout Mix",
                songs: [],
                id: 'playlist-workout',
                color: '#f39c12'
            },
            {
                name: "Chill Vibes",
                songs: [],
                id: 'playlist-chill',
                color: '#27ae60'
            }
        ];
        
        this.init();
    }
    
    init() {
        this.setupElements();
        this.setupEventListeners();
        this.setupAudioEvents();
        this.loadSettings(); // Load saved settings first
        this.loadPlaylists(); // Load saved playlists
        this.loadLocalFiles(); // Load saved local files
        this.loadSong(this.currentSongIndex);
        this.createPlaylist();
    }
    
    setupElements() {
        // Player controls
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        
        // Display elements
        this.albumImage = document.getElementById('albumImage');
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.currentTimeEl = document.getElementById('currentTime');
        this.totalTimeEl = document.getElementById('totalTime');
        
        // Progress elements
        this.progressBar = document.querySelector('.progress-bar');
        this.progressFill = document.getElementById('progressFill');
        this.progressHandle = document.getElementById('progressHandle');
        
        // Volume elements
        this.volumeSlider = document.querySelector('.volume-slider');
        this.volumeFill = document.getElementById('volumeFill');
        this.volumeHandle = document.getElementById('volumeHandle');
        
        // Search elements
        this.searchSection = document.getElementById('searchSection');
        this.searchInput = document.getElementById('searchInput');
        this.searchSubmitBtn = document.getElementById('searchSubmitBtn');
        this.searchLoading = document.getElementById('searchLoading');
        this.searchItems = document.getElementById('searchItems');
        this.closeSearch = document.getElementById('closeSearch');
        
        // Playlist elements
        this.playlistSection = document.getElementById('playlistSection');
        this.playlistItems = document.getElementById('playlistItems');
        this.closePlaylist = document.getElementById('closePlaylist');
        
        // Action buttons
        this.actionBtns = document.querySelectorAll('.action-btn');
    }
    
    setupEventListeners() {
        // Player controls
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.playPrevious());
        this.nextBtn.addEventListener('click', () => this.playNext());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());
        
        // Progress bar
        this.progressBar.addEventListener('click', (e) => this.seekTo(e));
        this.progressHandle.addEventListener('mousedown', () => this.startDrag('progress'));
        
        // Volume slider
        this.volumeSlider.addEventListener('click', (e) => this.setVolume(e));
        this.volumeHandle.addEventListener('mousedown', () => this.startDrag('volume'));
        
        // Menu functionality
        document.querySelector('.nav-left .fa-bars').parentElement.addEventListener('click', () => this.openMenu());
        
        // Search functionality
        document.querySelector('.nav-right .fa-search').parentElement.addEventListener('click', () => this.openSearch());
        this.closeSearch.addEventListener('click', () => this.closeSearchPanel());
        this.searchSubmitBtn.addEventListener('click', () => this.performSearch());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });
        
        // Monitor search input
        this.searchInput.addEventListener('input', (e) => {
            console.log('Search input:', e.target.value);
        });
        
        // Playlist
        this.actionBtns[2].addEventListener('click', () => this.togglePlaylist());
        this.closePlaylist.addEventListener('click', () => this.closePlaylistPanel());
        
        // Action buttons
        this.actionBtns[0].addEventListener('click', () => this.toggleLike());
        this.actionBtns[1].addEventListener('click', () => this.shareSong());
        
        // Global mouse events for dragging
        document.addEventListener('mousemove', (e) => this.handleDrag(e));
        document.addEventListener('mouseup', () => this.endDrag());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    setupAudioEvents() {
        // Audio time update
        this.audio.addEventListener('timeupdate', () => {
            this.updateProgress();
        });
        
        // Audio loaded
        this.audio.addEventListener('loadedmetadata', () => {
            this.duration = this.audio.duration;
            this.totalTimeEl.textContent = this.formatTime(this.duration);
        });
        
        // Audio ended
        this.audio.addEventListener('ended', () => {
            console.log('Song ended');
            if (this.isRepeating) {
                this.audio.currentTime = 0;
                this.audio.play();
            } else {
                this.playNext();
                if (this.isPlaying) {
                    this.audio.play();
                }
            }
        });
        
        // Audio error
        this.audio.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            this.showError('Failed to load audio. Please try another song.');
        });
        
        // Set initial volume
        this.audio.volume = this.volume;
    }
    
    showSettingsPanel() {
        const settingsHtml = `
            <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.95); z-index: 1000; display: flex; flex-direction: column; justify-content: center; align-items: center; backdrop-filter: blur(20px);">
                <div style="background: rgba(52,152,219,0.9); padding: 30px; border-radius: 15px; max-width: 400px; width: 90%; max-height: 80vh; overflow-y: auto;">
                    <h3 style="color: white; margin-bottom: 25px; text-align: center;">⚙️ Settings</h3>
                    
                    <!-- Volume Settings -->
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 16px;">🔊 Volume</h4>
                        <div style="display: flex; align-items: center; margin-bottom: 10px;">
                            <span style="color: rgba(255,255,255,0.8); min-width: 80px;">Volume:</span>
                            <input type="range" id="volumeSlider" min="0" max="100" value="${Math.round(this.volume * 100)}" 
                                   style="flex: 1; margin: 0 15px; accent: #3498db; height: 6px; border-radius: 3px;">
                            <span style="color: rgba(255,255,255,0.8); min-width: 50px; text-align: right;">${Math.round(this.volume * 100)}%</span>
                        </div>
                        <div style="display: flex; gap: 10px; justify-content: center;">
                            <button onclick="window.musicPlayer.setVolumeFromSettings(0)" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 12px;">🔇 Mute</button>
                            <button onclick="window.musicPlayer.setVolumeFromSettings(50)" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 12px;">🔉 Medium</button>
                            <button onclick="window.musicPlayer.setVolumeFromSettings(100)" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 12px;">🔊 Max</button>
                        </div>
                    </div>
                    
                    <!-- Playback Settings -->
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 16px;">▶️ Playback</h4>
                        <div style="display: flex; flex-direction: column; gap: 12px;">
                            <label style="display: flex; align-items: center; color: rgba(255,255,255,0.8); cursor: pointer;">
                                <input type="checkbox" id="autoPlayNext" ${this.autoPlayNext ? 'checked' : ''} 
                                       style="margin-right: 10px; accent: #3498db;">
                                <span>Auto-play next song</span>
                            </label>
                            <label style="display: flex; align-items: center; color: rgba(255,255,255,0.8); cursor: pointer;">
                                <input type="checkbox" id="showNotifications" ${this.showNotifications ? 'checked' : ''} 
                                       style="margin-right: 10px; accent: #3498db;">
                                <span>Show notifications</span>
                            </label>
                            <label style="display: flex; align-items: center; color: rgba(255,255,255,0.8); cursor: pointer;">
                                <input type="checkbox" id="crossfade" ${this.crossfade ? 'checked' : ''} 
                                       style="margin-right: 10px; accent: #3498db;">
                                <span>Crossfade between songs</span>
                            </label>
                        </div>
                    </div>
                    
                    <!-- Theme Settings -->
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 16px;">🎨 Theme</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                            <button onclick="window.musicPlayer.setTheme('dark')" style="background: #2c3e50; border: 1px solid #34495e; color: white; padding: 10px; border-radius: 6px; cursor: pointer; font-size: 12px;">
                                🌙 Dark Theme
                            </button>
                            <button onclick="window.musicPlayer.setTheme('blue')" style="background: #3498db; border: 1px solid #2980b9; color: white; padding: 10px; border-radius: 6px; cursor: pointer; font-size: 12px;">
                                🌊 Blue Theme
                            </button>
                        </div>
                    </div>
                    
                    <!-- Storage Settings -->
                    <div style="margin-bottom: 20px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 16px;">💾 Storage</h4>
                        <div style="display: flex; flex-direction: column; gap: 10px;">
                            <div style="color: rgba(255,255,255,0.8); font-size: 14px; margin-bottom: 5px;">
                                Songs in library: <strong style="color: #27ae60;">${this.songs.length}</strong>
                            </div>
                            <button onclick="window.musicPlayer.clearStorage()" style="background: rgba(231,76,60,0.8); border: 1px solid #e74c3c; color: white; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 12px; width: 100%;">
                                🗑️ Clear Local Storage
                            </button>
                        </div>
                    </div>
                    
                    <div style="margin-top: 25px; text-align: center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove(); window.musicPlayer.saveSettings()" style="background: rgba(46,204,113,0.9); border: none; color: white; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 14px;">💾 Save Settings</button>
                    </div>
                </div>
            </div>
        `;
        
        const settingsDiv = document.createElement('div');
        settingsDiv.innerHTML = settingsHtml;
        document.body.appendChild(settingsDiv);
        
        // Store reference for settings functions
        window.musicPlayer = this;
        
        // Add volume slider listener
        const volumeSlider = document.getElementById('volumeSlider');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.volume = e.target.value / 100;
                this.updateVolume();
            });
        }
        
        // Add checkbox listeners
        const autoPlayNext = document.getElementById('autoPlayNext');
        const showNotifications = document.getElementById('showNotifications');
        const crossfade = document.getElementById('crossfade');
        
        if (autoPlayNext) {
            autoPlayNext.addEventListener('change', (e) => {
                this.autoPlayNext = e.target.checked;
            });
        }
        
        if (showNotifications) {
            showNotifications.addEventListener('change', (e) => {
                this.showNotifications = e.target.checked;
            });
        }
        
        if (crossfade) {
            crossfade.addEventListener('change', (e) => {
                this.crossfade = e.target.checked;
            });
        }
        
        // Add click outside to close
        settingsDiv.addEventListener('click', (e) => {
            if (e.target === settingsDiv) {
                settingsDiv.remove();
            }
        });
    }
    
    setVolumeFromSettings(value) {
        this.volume = value / 100;
        this.updateVolume();
        const slider = document.getElementById('volumeSlider');
        if (slider) {
            slider.value = value;
        }
        this.showToast(`Volume set to ${value}%`);
    }
    
    setTheme(theme) {
        const body = document.body;
        const player = document.querySelector('.music-player');
        
        if (theme === 'dark') {
            body.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
            player.style.background = 'linear-gradient(180deg, #2c3e50 0%, #34495e 50%, #2c3e50 100%)';
            this.showToast('🌙 Dark theme applied');
        } else if (theme === 'blue') {
            body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            player.style.background = 'linear-gradient(180deg, #3498db 0%, #2980b9 50%, #3498db 100%)';
            this.showToast('🌊 Blue theme applied');
        }
    }
    
    saveSettings() {
        const settings = {
            volume: this.volume,
            autoPlayNext: this.autoPlayNext,
            showNotifications: this.showNotifications,
            crossfade: this.crossfade,
            theme: this.currentTheme || 'default'
        };
        
        localStorage.setItem('musicPlayerSettings', JSON.stringify(settings));
        this.showToast('💾 Settings saved successfully!');
    }
    
    loadSettings() {
        const saved = localStorage.getItem('musicPlayerSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            this.volume = settings.volume || 0.7;
            this.autoPlayNext = settings.autoPlayNext || false;
            this.showNotifications = settings.showNotifications !== undefined ? settings.showNotifications : true;
            this.crossfade = settings.crossfade || false;
            this.currentTheme = settings.theme || 'default';
            
            // Apply loaded settings
            this.updateVolume();
            
            if (this.currentTheme !== 'default') {
                this.setTheme(this.currentTheme);
            }
        }
    }
    
    showMusicLibrary() {
        // Create music library with your actual music folder files
        const musicFiles = [
            {
                title: "song1.mp3",
                artist: "Local Artist",
                album: "Music Folder",
                duration: "3:45",
                cover: "https://picsum.photos/seed/song1/300/300.jpg",
                audioUrl: "music/song1.mp3",
                id: 'music-folder-1'
            },
            {
                title: "song2.mp3", 
                artist: "Local Artist",
                album: "Music Folder",
                duration: "4:20",
                cover: "https://picsum.photos/seed/song2/300/300.jpg",
                audioUrl: "music/song2.mp3",
                id: 'music-folder-2'
            },
            {
                title: "song3.mp3",
                artist: "Local Artist",
                album: "Music Folder", 
                duration: "2:55",
                cover: "https://picsum.photos/seed/song3/300/300.jpg",
                audioUrl: "music/song3.mp3",
                id: 'music-folder-3'
            }
        ];
        
        // Add any songs you've added via browse
        const localFiles = this.songs.filter(song => song.source === 'local-file');
        
        const libraryHtml = `
            <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.95); z-index: 1000; display: flex; flex-direction: column; justify-content: center; align-items: center; backdrop-filter: blur(20px);">
                <div style="background: rgba(52,152,219,0.9); padding: 30px; border-radius: 15px; max-width: 450px; width: 90%; max-height: 80vh; overflow-y: auto;">
                    <h3 style="color: white; margin-bottom: 20px; text-align: center;">🎵 Music Library</h3>
                    
                    <!-- Music Folder Files -->
                    <div style="margin-bottom: 25px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 16px;">📁 Music Folder</h4>
                        <div style="color: rgba(255,255,255,0.7); margin-bottom: 15px; font-size: 14px;">
                            ${musicFiles.length} files in your music folder
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 10px;">
                            ${musicFiles.map((file, index) => `
                                <div style="display: flex; align-items: center; padding: 12px; background: rgba(255,255,255,0.1); border-radius: 8px; cursor: pointer; transition: all 0.3s;"
                                     onmouseover="this.style.background='rgba(255,255,255,0.2)'"
                                     onmouseout="this.style.background='rgba(255,255,255,0.1)'"
                                     onclick="window.musicPlayer.playFromLibrary('${file.id}')">
                                    <img src="${file.cover}" alt="${file.title}" style="width: 50px; height: 50px; border-radius: 8px; margin-right: 15px;">
                                    <div style="flex: 1;">
                                        <div style="color: white; font-size: 14px; font-weight: 600; margin-bottom: 3px;">${file.title}</div>
                                        <div style="color: rgba(255,255,255,0.7); font-size: 12px; margin-bottom: 2px;">${file.artist}</div>
                                        <div style="color: rgba(255,255,255,0.6); font-size: 11px;">${file.duration} • ${file.album}</div>
                                    </div>
                                    <div style="color: #27ae60; font-size: 24px;">▶️</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- Added Local Files -->
                    ${localFiles.length > 0 ? `
                        <div style="margin-bottom: 25px;">
                            <h4 style="color: white; margin-bottom: 15px; font-size: 16px;">➕ Your Added Files</h4>
                            <div style="color: rgba(255,255,255,0.7); margin-bottom: 15px; font-size: 14px;">
                                ${localFiles.length} files you've added to library
                            </div>
                            <div style="display: flex; flex-direction: column; gap: 10px;">
                                ${localFiles.map((file, index) => `
                                    <div style="display: flex; align-items: center; padding: 12px; background: ${file.needsFile ? 'rgba(231,76,60,0.2)' : 'rgba(46,204,113,0.2)'}; border-radius: 8px; cursor: pointer; transition: all 0.3s;"
                                         onmouseover="this.style.background='${file.needsFile ? 'rgba(231,76,60,0.3)' : 'rgba(46,204,113,0.3)'}'"
                                         onmouseout="this.style.background='${file.needsFile ? 'rgba(231,76,60,0.2)' : 'rgba(46,204,113,0.2)'}'"
                                         onclick="window.musicPlayer.playFromLibrary('${file.id}')">
                                        <div style="width: 50px; height: 50px; border-radius: 8px; margin-right: 15px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">
                                            ${file.needsFile ? '⚠️' : '🎵'}
                                        </div>
                                        <div style="flex: 1;">
                                            <div style="color: white; font-size: 14px; font-weight: 600; margin-bottom: 3px;">${file.title}</div>
                                            <div style="color: rgba(255,255,255,0.7); font-size: 12px; margin-bottom: 2px;">${file.artist || 'Unknown Artist'}</div>
                                            <div style="color: rgba(255,255,255,0.6); font-size: 11px;">
                                                ${file.duration || 'Unknown'} • ${file.album || 'Local File'} 
                                                ${file.fileSize ? `• ${file.fileSize}` : ''}
                                                ${file.needsFile ? '• Needs file' : ''}
                                            </div>
                                        </div>
                                        <div style="color: ${file.needsFile ? '#e74c3c' : '#27ae60'}; font-size: 24px;">
                                            ${file.needsFile ? '🔄' : '▶️'}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                            ${localFiles.some(f => f.needsFile) ? `
                                <div style="color: rgba(231,76,60,0.8); font-size: 12px; margin-top: 10px; text-align: center;">
                                    ⚠️ Some files need to be re-browsed for playback
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}
                    
                    <!-- Stats -->
                    <div style="margin-bottom: 20px;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; color: rgba(255,255,255,0.8);">
                            <div style="text-align: center;">
                                <div style="font-size: 20px; margin-bottom: 5px;">${musicFiles.length + localFiles.length}</div>
                                <div style="font-size: 12px;">Total Files</div>
                            </div>
                            <div style="text-align: center;">
                                <div style="font-size: 20px; margin-bottom: 5px;">${this.songs.length}</div>
                                <div style="font-size: 12px;">In Playlist</div>
                            </div>
                        </div>
                    </div>
                    
                    <div style="margin-top: 25px; text-align: center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 14px;">❌ Close</button>
                    </div>
                </div>
            </div>
        `;
        
        const libraryDiv = document.createElement('div');
        libraryDiv.innerHTML = libraryHtml;
        document.body.appendChild(libraryDiv);
        
        // Store reference for library functions
        window.musicPlayer = this;
    }
    
    playFromLibrary(songId) {
        // Find the song by ID
        let song = this.songs.find(s => s.id === songId);
        
        // If not found in current songs, check music folder files
        if (!song) {
            const musicFiles = [
                {
                    title: "song1.mp3",
                    artist: "Local Artist",
                    album: "Music Folder",
                    duration: "3:45",
                    cover: "https://picsum.photos/seed/song1/300/300.jpg",
                    audioUrl: "music/song1.mp3",
                    id: 'music-folder-1'
                },
                {
                    title: "song2.mp3", 
                    artist: "Local Artist",
                    album: "Music Folder",
                    duration: "4:20",
                    cover: "https://picsum.photos/seed/song2/300/300.jpg",
                    audioUrl: "music/song2.mp3",
                    id: 'music-folder-2'
                },
                {
                    title: "song3.mp3",
                    artist: "Local Artist",
                    album: "Music Folder", 
                    duration: "2:55",
                    cover: "https://picsum.photos/seed/song3/300/300.jpg",
                    audioUrl: "music/song3.mp3",
                    id: 'music-folder-3'
                }
            ];
            song = musicFiles.find(s => s.id === songId);
            
            // Add to playlist if not already there
            if (song && !this.songs.find(s => s.id === songId)) {
                this.songs.push(song);
                this.createPlaylist();
                this.showToast(`Added "${song.title}" to playlist`);
            }
        }
        
        if (song) {
            // Find and play the song
            const songIndex = this.songs.findIndex(s => s.id === songId);
            if (songIndex !== -1) {
                this.currentSongIndex = songIndex;
                this.loadSong(songIndex);
                this.playSong();
                this.showToast(`Now playing: ${song.title}`);
            }
        }
    }
    
    showAboutPanel() {
        const aboutHtml = `
            <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.95); z-index: 1000; display: flex; flex-direction: column; justify-content: center; align-items: center; backdrop-filter: blur(20px);">
                <div style="background: rgba(52,152,219,0.9); padding: 40px; border-radius: 15px; max-width: 450px; width: 90%; max-height: 80vh; overflow-y: auto;">
                    <h3 style="color: white; margin-bottom: 25px; text-align: center;">ℹ️ About Music Player</h3>
                    
                    <!-- App Info -->
                    <div style="margin-bottom: 30px; text-align: center;">
                        <h4 style="color: #3498db; font-size: 24px; margin-bottom: 10px;">🎵 Music Player v2.0</h4>
                        <p style="color: rgba(255,255,255,0.8); font-size: 16px; margin-bottom: 15px;">
                            <strong>Free Music Edition</strong> - Local & Online Music Player
                        </p>
                    </div>
                    
                    <!-- Features -->
                    <div style="margin-bottom: 30px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 18px;">✨ Features</h4>
                        <ul style="color: rgba(255,255,255,0.8); line-height: 1.8; padding-left: 20px;">
                            <li>🎵 Play local MP3 files from your computer</li>
                            <li>🌐 Browse free music sources (Jamendo, Archive, Bandcamp)</li>
                            <li>🎶 Offline demo mode - Works without internet</li>
                            <li>⚙️ Full settings panel - Volume, themes, playback</li>
                            <li>📋 Music library - Browse your music folder</li>
                            <li>🔊 Search functionality - Find songs by title/artist</li>
                            <li>🎨 Multiple themes - Dark, blue, and default</li>
                        </ul>
                    </div>
                    
                    <!-- Stats -->
                    <div style="margin-bottom: 30px;">
                        <h4 style="color: white; margin-bottom: 15px; font-size: 18px;">📊 Current Stats</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; color: rgba(255,255,255,0.8);">
                            <div style="text-align: center;">
                                <div style="font-size: 24px; margin-bottom: 5px;">${this.songs.length}</div>
                                <div style="font-size: 12px;">Songs in Library</div>
                            </div>
                            <div style="text-align: center;">
                                <div style="font-size: 24px; margin-bottom: 5px;">${this.songs.filter(s => s.audioUrl).length}</div>
                                <div style="font-size: 12px;">Playable Songs</div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Credits -->
                    <div style="margin-bottom: 20px;">
                        <h4 style="color: #27ae60; margin-bottom: 10px; font-size: 16px;">👨 Created By</h4>
                        <p style="color: rgba(255,255,255,0.7); font-size: 14px; text-align: center; line-height: 1.6;">
                            Music Player with free music sources<br>
                            Built with HTML5, CSS3, and JavaScript<br>
                            Supporting independent artists worldwide<br>
                            <small style="color: rgba(255,255,255,0.5);">
                                Version 2.0 - Free Music Edition<br>
                                © 2024 Local Music Player
                            </small>
                        </p>
                    </div>
                    
                    <div style="margin-top: 25px; text-align: center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: rgba(46,204,113,0.9); border: none; color: white; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 14px;">❌ Close</button>
                    </div>
                </div>
            </div>
        `;
        
        const aboutDiv = document.createElement('div');
        aboutDiv.innerHTML = aboutHtml;
        document.body.appendChild(aboutDiv);
        
        // Add click outside to close
        aboutDiv.addEventListener('click', (e) => {
            if (e.target === aboutDiv) {
                aboutDiv.remove();
            }
        });
    }
    
    async performSearch() {
        const query = this.searchInput.value.trim().toLowerCase();
        console.log('Searching local songs for:', query);
        
        if (!query || query.length < 1) {
            this.showError('Please enter at least 1 character to search');
            return;
        }
        
        this.showSearchLoading();
        
        try {
            // Search through local songs
            const results = this.searchLocalSongs(query);
            console.log('Local search results:', results);
            this.displaySearchResults(results);
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Failed to search. Please try again.');
            this.hideSearchLoading();
        }
    }
    
    searchLocalSongs(query) {
        // Search through your local songs
        const results = this.localSongs.filter(song => 
            song.title.toLowerCase().includes(query) ||
            song.artist.toLowerCase().includes(query) ||
            song.album.toLowerCase().includes(query)
        );
        
        if (results.length === 0) {
            // If no local results, suggest adding more songs
            return [{
                name: `No local songs found for "${query}"`,
                artist_name: "Add more songs to your music folder",
                album_name: "Instructions below",
                duration: 0,
                audio: null,
                id: 'no-results',
                image: "https://picsum.photos/seed/no-results/300/300.jpg"
            }];
        }
        
        // Transform local songs to search result format
        return results.map((song, index) => ({
            name: song.title,
            artist_name: song.artist,
            album_name: song.album,
            duration: this.parseDuration(song.duration),
            audio: song.audioUrl,
            id: 'local-' + index,
            image: song.cover
        }));
    }
    
    parseDuration(durationStr) {
        // Convert "3:45" to seconds
        const parts = durationStr.split(':');
        return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    }
    
    async searchMusic(query) {
        console.log('Starting search for:', query);
        
        // Try Spotify API first with your credentials
        try {
            const clientId = '83bfa6c06eaf4f1480c2ff284c3e0a77';
            const clientSecret = 'b210b690e1384194bba1f261c27ae7f8';
            
            console.log('Attempting Spotify API with your credentials...');
            
            // Get access token
            const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': 'Basic ' + btoa(clientId + ':' + clientSecret)
                },
                body: 'grant_type=client_credentials'
            });
            
            console.log('Token response status:', tokenResponse.status);
            
            if (!tokenResponse.ok) {
                throw new Error(`Spotify token error: ${tokenResponse.status} - ${tokenResponse.statusText}`);
            }
            
            const tokenData = await tokenResponse.json();
            const accessToken = tokenData.access_token;
            
            if (!accessToken) {
                throw new Error('Failed to get Spotify access token');
            }
            
            console.log('Got Spotify access token successfully');
            
            // Search for tracks
            const searchResponse = await fetch(
                `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=10`,
                {
                    headers: {
                        'Authorization': 'Bearer ' + accessToken
                    }
                }
            );
            
            console.log('Search response status:', searchResponse.status);
            
            if (!searchResponse.ok) {
                throw new Error(`Spotify search error: ${searchResponse.status} - ${searchResponse.statusText}`);
            }
            
            const searchData = await searchResponse.json();
            const results = searchData.tracks.items || [];
            
            console.log('Spotify API results:', results);
            
            if (results.length === 0) {
                throw new Error('No results found on Spotify');
            }
            
            // Transform Spotify results to our format
            return results.map(track => ({
                name: track.name,
                artist_name: track.artists[0]?.name || 'Unknown Artist',
                album_name: track.album?.name || 'Unknown Album',
                duration: track.duration_ms / 1000,
                audio: track.preview_url, // 30-second preview
                id: track.id,
                image: track.album?.images[0]?.url || `https://picsum.photos/seed/spotify-${track.id}/300/300.jpg`,
                spotify_url: track.external_urls?.spotify || null
            }));
            
        } catch (error) {
            console.error('Spotify API failed:', error);
            this.showToast(`Spotify failed: ${error.message.substring(0, 50)}...`);
            
            // Fallback to Jamendo if Spotify fails
            try {
                console.log('Trying Jamendo API...');
                const response = await fetch(
                    `https://api.jamendo.com/v3.0/tracks/search?client_id=b4e7b179&format=json&search=${encodeURIComponent(query)}&limit=10&include=musicinfo`
                );
                
                console.log('Jamendo response status:', response.status);
                
                if (!response.ok) {
                    throw new Error(`Jamendo error: ${response.status}`);
                }
                
                const data = await response.json();
                const results = data.results || [];
                
                console.log('Jamendo API results:', results);
                
                if (results.length === 0) {
                    throw new Error('No results found on Jamendo');
                }
                
                // Transform Jamendo results to our format
                return results.map(track => ({
                    name: track.name,
                    artist_name: track.artist_name,
                    album_name: track.album_name || 'Unknown Album',
                    duration: track.duration,
                    audio: track.audio, // Real audio URL from Jamendo
                    id: track.id,
                    image: track.image || `https://picsum.photos/seed/jamendo-${track.id}/300/300.jpg`
                }));
                
            } catch (jamendoError) {
                console.error('Both APIs failed:', jamendoError);
                this.showToast('Both APIs failed, using demo music');
                
                // Final fallback to mock search
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const mockSongs = [
                    {
                        name: `${query} - Demo Track 1`,
                        artist_name: "Demo Artist",
                        album_name: "Demo Album",
                        duration: 240,
                        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                        id: 'mock-1'
                    },
                    {
                        name: `Dance ${query}`,
                        artist_name: "Electronic Vibes",
                        album_name: "Party Mix",
                        duration: 180,
                        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                        id: 'mock-2'
                    },
                    {
                        name: `${query} Remix`,
                        artist_name: "DJ Master",
                        album_name: "Club Hits",
                        duration: 200,
                        audio: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                        id: 'mock-3'
                    }
                ];
                
                return mockSongs.slice(0, Math.floor(Math.random() * 3) + 3);
            }
        }
    }
    
    displaySearchResults(results) {
        this.hideSearchLoading();
        this.searchItems.innerHTML = '';
        
        if (results.length === 0) {
            this.searchItems.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #bdc3c7;">
                    <p>No results found for "${this.searchInput.value}"</p>
                </div>
            `;
            return;
        }
        
        results.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = 'search-item';
            
            // Use local song artwork
            const imageUrl = track.image || `https://picsum.photos/seed/local-${track.id}/300/300.jpg`;
            
            // Check if this is a no-result message
            const isNoResult = track.id === 'no-results';
            
            item.innerHTML = `
                <img src="${imageUrl}" alt="${track.name}">
                <div class="search-info">
                    <h4>${track.name}</h4>
                    <p>${track.artist_name}</p>
                    <p>${track.album_name}</p>
                    ${isNoResult ? '<small style="color: #e74c3c;">📁 Add MP3 files to music folder</small>' : '<small style="color: #27ae60;">🎵 Local File</small>'}
                </div>
                <div class="search-duration">${this.formatTime(track.duration || 180)}</div>
                ${isNoResult ? '<button class="search-play-btn" disabled>❌</button>' : '<button class="search-play-btn">Play</button>'}
            `;
            
            // Add play functionality only for real songs
            if (!isNoResult) {
                const playBtn = item.querySelector('.search-play-btn');
                playBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.playSearchResult(track, track.id);
                });
                
                // Add click functionality to play song
                item.addEventListener('click', () => {
                    this.playSearchResult(track, track.id);
                });
            }
            
            this.searchItems.appendChild(item);
        });
    }
    
    playSearchResult(track, trackId) {
        // Check if this is a no-result message
        if (trackId === 'no-results') {
            this.showError('This is not a playable song. Add MP3 files to your music folder.');
            return;
        }
        
        // Create a new song object from local search result
        const newSong = {
            title: track.name,
            artist: track.artist_name,
            album: track.album_name || 'Unknown Album',
            duration: this.formatTime(track.duration || 180),
            cover: track.image || `https://picsum.photos/seed/local-${trackId}/300/300.jpg`,
            audioUrl: track.audio, // Local file path
            id: trackId,
            source: 'local'
        };
        
        console.log('Adding local song:', newSong);
        console.log('Local audio URL:', newSong.audioUrl);
        
        // Check if song already exists in playlist
        const existingIndex = this.songs.findIndex(song => song.title === newSong.title && song.artist === newSong.artist);
        
        if (existingIndex === -1) {
            // Add to the beginning of songs array if not exists
            this.songs.unshift(newSong);
            this.currentSongIndex = 0;
        } else {
            // Play existing song
            this.currentSongIndex = existingIndex;
        }
        
        // Load and play the song
        this.loadSong(this.currentSongIndex);
        this.createPlaylist(); // Refresh playlist
        
        // Try to play the local audio
        const playAudio = () => {
            this.isPlaying = true;
            this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            document.body.classList.add('playing');
            
            // Try to play the local audio file
            this.audio.play().then(() => {
                console.log('Successfully playing local song:', newSong.title);
                this.showToast(`Now playing: ${newSong.title} by ${newSong.artist}`);
            }).catch(error => {
                console.error('Failed to play local audio:', error);
                this.showError(`Failed to play "${newSong.title}". Check if the file exists at: ${newSong.audioUrl}`);
                this.isPlaying = false;
                this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
                document.body.classList.remove('playing');
            });
        };
        
        // Check if audio is ready, if not wait
        if (this.audio.readyState >= 2) { // HAVE_CURRENT_DATA
            playAudio();
        } else {
            // Wait for audio to be ready
            this.audio.addEventListener('canplay', playAudio, { once: true });
            // Fallback timeout
            setTimeout(() => {
                if (this.audio.readyState < 2) {
                    console.log('Audio not ready, trying anyway');
                    playAudio();
                }
            }, 2000);
        }
        
        // Close search panel
        this.closeSearchPanel();
    }
    
    loadSong(index) {
        const song = this.songs[index];
        if (!song) {
            console.error('Song not found at index:', index);
            return;
        }
        
        this.currentSongIndex = index;
        
        // Stop current audio
        this.audio.pause();
        this.audio.src = '';
        
        // Update display
        this.songTitle.textContent = song.title;
        this.artistName.textContent = song.artist;
        this.albumImage.src = song.cover;
        this.totalTimeEl.textContent = song.duration;
        
        // Load new audio
        if (song.audioUrl) {
            console.log('Loading audio URL:', song.audioUrl);
            this.audio.src = song.audioUrl;
            this.audio.load();
        } else {
            console.log('No audio URL for song:', song.title);
        }
        
        // Reset progress
        this.currentTime = 0;
        this.duration = 0;
        this.updateProgress();
        
        // Update playlist active item
        this.updatePlaylistActive();
        
        console.log(`Loaded: ${song.title} by ${song.artist}`);
    }
    
    togglePlay() {
        if (!this.songs[this.currentSongIndex]) {
            this.showError('No song selected. Please search for music first.');
            return;
        }
        
        const song = this.songs[this.currentSongIndex];
        
        if (!song.audioUrl) {
            this.showError('No audio preview available for this song. This is a limitation of Spotify\'s API - only 30-second previews are available. Try searching for another song.');
            return;
        }
        
        this.isPlaying = !this.isPlaying;
        
        if (this.isPlaying) {
            this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            document.body.classList.add('playing');
            this.audio.play().catch(error => {
                console.error('Audio play failed:', error);
                this.showError('Failed to play audio. Please try again.');
                this.isPlaying = false;
                this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
                document.body.classList.remove('playing');
            });
        } else {
            this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
            document.body.classList.remove('playing');
            this.audio.pause();
        }
    }
    
    playPrevious() {
        if (this.songs.length === 0) return;
        
        if (this.isShuffled) {
            this.currentSongIndex = Math.floor(Math.random() * this.songs.length);
        } else {
            this.currentSongIndex = (this.currentSongIndex - 1 + this.songs.length) % this.songs.length;
        }
        this.loadSong(this.currentSongIndex);
        if (this.isPlaying) {
            this.audio.play();
        }
    }
    
    playNext() {
        if (this.songs.length === 0) return;
        
        if (this.isShuffled) {
            this.currentSongIndex = Math.floor(Math.random() * this.songs.length);
        } else {
            this.currentSongIndex = (this.currentSongIndex + 1) % this.songs.length;
        }
        this.loadSong(this.currentSongIndex);
        if (this.isPlaying) {
            this.audio.play();
        }
    }
    
    toggleShuffle() {
        this.isShuffled = !this.isShuffled;
        this.shuffleBtn.classList.toggle('active');
        console.log('Shuffle:', this.isShuffled ? 'ON' : 'OFF');
    }
    
    toggleRepeat() {
        this.isRepeating = !this.isRepeating;
        this.repeatBtn.classList.toggle('active');
        console.log('Repeat:', this.isRepeating ? 'ON' : 'OFF');
    }
    
    seekTo(event) {
        if (!this.audio.duration) return;
        
        const rect = this.progressBar.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        this.currentTime = percent * this.audio.duration;
        this.audio.currentTime = this.currentTime;
        this.updateProgress();
    }
    
    setVolume(event) {
        const rect = this.volumeSlider.getBoundingClientRect();
        const percent = (event.clientX - rect.left) / rect.width;
        this.volume = Math.max(0, Math.min(1, percent));
        this.updateVolume();
    }
    
    updateProgress() {
        const duration = this.audio.duration || this.duration;
        const currentTime = this.audio.currentTime || this.currentTime;
        
        if (duration > 0) {
            const percent = (currentTime / duration) * 100;
            this.progressFill.style.width = percent + '%';
            this.progressHandle.style.left = percent + '%';
            this.currentTimeEl.textContent = this.formatTime(currentTime);
        }
    }
    
    updateVolume() {
        const percent = this.volume * 100;
        this.volumeFill.style.width = percent + '%';
        this.volumeHandle.style.left = percent + '%';
        this.audio.volume = this.volume;
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    createPlaylist() {
        this.playlistItems.innerHTML = '';
        
        if (this.songs.length === 0) {
            this.playlistItems.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #bdc3c7;">
                    <p>No songs in playlist. Search for music above!</p>
                </div>
            `;
            return;
        }
        
        this.songs.forEach((song, index) => {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            if (index === this.currentSongIndex) {
                item.classList.add('active');
            }
            
            item.innerHTML = `
                <img src="${song.cover}" alt="${song.title}">
                <div class="playlist-info">
                    <h4>${song.title}</h4>
                    <p>${song.artist}</p>
                </div>
                <div class="playlist-duration">${song.duration}</div>
            `;
            
            item.addEventListener('click', () => {
                this.currentSongIndex = index;
                this.loadSong(index);
                if (this.isPlaying) {
                    this.audio.play();
                }
            });
            
            this.playlistItems.appendChild(item);
        });
    }
    
    updatePlaylistActive() {
        const items = this.playlistItems.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            item.classList.toggle('active', index === this.currentSongIndex);
        });
    }
    
    openSearch() {
        this.searchSection.classList.add('active');
        this.searchInput.focus();
    }
    
    closeSearchPanel() {
        this.searchSection.classList.remove('active');
        this.searchInput.value = '';
        this.searchItems.innerHTML = '';
    }
    
    showSearchLoading() {
        this.searchLoading.style.display = 'block';
        this.searchItems.innerHTML = '';
    }
    
    hideSearchLoading() {
        this.searchLoading.style.display = 'none';
    }
    
    togglePlaylist() {
        this.playlistSection.classList.toggle('active');
    }
    
    closePlaylistPanel() {
        this.playlistSection.classList.remove('active');
    }
    
    toggleLike() {
        this.actionBtns[0].classList.toggle('active');
        const isLiked = this.actionBtns[0].classList.contains('active');
        console.log('Song liked:', isLiked);
        this.showToast(isLiked ? 'Added to favorites' : 'Removed from favorites');
    }
    
    shareSong() {
        if (this.songs[this.currentSongIndex]) {
            const song = this.songs[this.currentSongIndex];
            const shareText = `Now listening to "${song.title}" by ${song.artist}`;
            
            if (navigator.share) {
                navigator.share({
                    title: song.title,
                    text: shareText,
                    url: window.location.href
                });
            } else {
                navigator.clipboard.writeText(shareText);
                this.showToast('Share link copied to clipboard');
            }
        }
    }
    
    startDrag(type) {
        this.isDragging = true;
        this.dragType = type;
    }
    
    handleDrag(event) {
        if (!this.isDragging) return;
        
        if (this.dragType === 'progress') {
            this.seekTo(event);
        } else if (this.dragType === 'volume') {
            this.setVolume(event);
        }
    }
    
    endDrag() {
        this.isDragging = false;
        this.dragType = null;
    }
    
    handleKeyboard(event) {
        switch(event.code) {
            case 'Space':
                event.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                this.playPrevious();
                break;
            case 'ArrowRight':
                this.playNext();
                break;
            case 'ArrowUp':
                this.volume = Math.min(1, this.volume + 0.1);
                this.updateVolume();
                break;
            case 'ArrowDown':
                this.volume = Math.max(0, this.volume - 0.1);
                this.updateVolume();
                break;
        }
    }
    
    showError(message) {
        const toast = document.createElement('div');
        toast.className = 'error-toast';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(231, 76, 60, 0.9);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 1000;
            font-size: 14px;
            backdrop-filter: blur(10px);
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    // Menu functionality
    openMenu() {
        const menuOptions = [
            { icon: '🎵', text: 'Music Library', action: 'library' },
            { icon: '📁', text: 'Browse Local Files', action: 'browse' },
            { icon: '🌐', text: 'Free Music Sources', action: 'free-music' },
            { icon: '❤️', text: 'Favorites', action: 'favorites' },
            { icon: '⚙️', text: 'Settings', action: 'settings' },
            { icon: 'ℹ️', text: 'About', action: 'about' },
            { icon: '🗑️', text: 'Clear Playlist', action: 'clear' },
            { icon: '🔄', text: 'Reset Player', action: 'reset' }
        ];
        
        const menuHtml = `
            <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.95); z-index: 1000; display: flex; flex-direction: column; justify-content: center; align-items: center; backdrop-filter: blur(20px);">
                <div style="background: rgba(52,152,219,0.9); padding: 30px; border-radius: 15px; max-width: 350px; width: 90%;">
                    <h3 style="color: white; margin-bottom: 20px; text-align: center;">Menu</h3>
                    ${menuOptions.map((option, index) => `
                        <div id="menu-item-${index}" style="display: flex; align-items: center; padding: 12px; cursor: pointer; border-radius: 8px; transition: background 0.2s; color: white;" 
                             onmouseover="this.style.background='rgba(255,255,255,0.1)'" 
                             onmouseout="this.style.background='transparent'">
                            <span style="font-size: 20px; margin-right: 15px;">${option.icon}</span>
                            <span>${option.text}</span>
                        </div>
                    `).join('')}
                    <div style="margin-top: 20px; text-align: center;">
                        <button id="menu-close" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 10px 20px; border-radius: 8px; cursor: pointer;">Close</button>
                    </div>
                </div>
            </div>
        `;
        
        const menuDiv = document.createElement('div');
        menuDiv.innerHTML = menuHtml;
        document.body.appendChild(menuDiv);
        
        // Store reference for menu functions
        window.musicPlayer = this;
        
        // Add click handlers for menu options
        console.log('Setting up menu handlers for', menuOptions.length, 'options');
        menuOptions.forEach((option, index) => {
            const menuItem = document.getElementById(`menu-item-${index}`);
            console.log(`Setting up handler for menu item ${index}:`, option.action, menuItem);
            if (menuItem) {
                menuItem.addEventListener('click', (e) => {
                    e.stopPropagation();
                    console.log('Menu item clicked:', option.action);
                    if (option.action === 'library') {
                        console.log('Opening music library...');
                        this.showMusicLibrary();
                    } else if (option.action === 'browse') {
                        console.log('Opening file browser...');
                        this.browseLocalFiles();
                    } else if (option.action === 'free-music') {
                        console.log('Opening free music sources...');
                        this.showFreeMusicSources();
                    } else if (option.action === 'settings') {
                        console.log('Opening settings panel...');
                        this.showSettingsPanel();
                    } else if (option.action === 'about') {
                        console.log('Opening about panel...');
                        this.showAboutPanel();
                    } else if (option.action === 'clear') {
                        console.log('Clearing playlist...');
                        if (confirm('Clear all searched songs? This will keep only the default 3 songs.')) {
                            this.songs = this.songs.filter((song, index) => index < 3);
                            this.currentSongIndex = 0;
                            this.loadSong(0);
                            this.createPlaylist();
                            this.showToast('Playlist cleared!');
                        }
                    } else if (option.action === 'reset') {
                        console.log('Resetting player...');
                        if (confirm('Reset player to default settings?')) {
                            this.audio.pause();
                            this.isPlaying = false;
                            this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
                            document.body.classList.remove('playing');
                            this.currentSongIndex = 0;
                            this.loadSong(0);
                            this.volume = 0.7;
                            this.updateVolume();
                            this.isShuffled = false;
                            this.isRepeating = false;
                            this.shuffleBtn.classList.remove('active');
                            this.repeatBtn.classList.remove('active');
                            this.showToast('Player reset to defaults');
                        }
                    } else {
                        console.log('Feature not implemented:', option.action);
                        this.showToast('Feature coming soon!');
                    }
                    menuDiv.remove(); // Close menu after action
                });
            } else {
                console.warn('Menu item not found:', `menu-item-${index}`);
            }
        });
        
        // Add close button handler
        const closeBtn = document.getElementById('menu-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                menuDiv.remove();
            });
        }
        
        // Add click outside to close
        menuDiv.addEventListener('click', (e) => {
            if (e.target === menuDiv) {
                menuDiv.remove();
            }
        });
    }
    
        
    showFreeMusicSources() {
        // Check if online
        const isOnline = navigator.onLine;
        
        if (!isOnline) {
            this.showError('No internet connection. Use "Browse Local Files" to add music from your computer.');
            return;
        }
        
        const freeSources = [
            {
                name: 'Jamendo',
                description: 'Free independent artists with full-length tracks',
                url: 'https://www.jamendo.com',
                icon: '🎵',
                color: '#e74c3c',
                offline: true // This one works offline via search
            },
            {
                name: 'Free Music Archive',
                description: 'Public domain and Creative Commons music',
                url: 'https://archive.org/details/audio',
                icon: '📚',
                color: '#3498db',
                offline: false
            },
            {
                name: 'SoundCloud',
                description: 'Independent artists and remixes',
                url: 'https://soundcloud.com/explore',
                icon: '🔊',
                color: '#f39c12',
                offline: false
            },
            {
                name: 'Bandcamp',
                description: 'Direct from artists, supports creators',
                url: 'https://bandcamp.com/discover',
                icon: '🎸',
                color: '#27ae60',
                offline: false
            },
            {
                name: 'Offline Demo Mode',
                description: 'Built-in demo tracks (no internet needed)',
                url: '#offline-demo',
                icon: '🎶',
                color: '#9b59b6',
                offline: true
            }
        ];
        
        const sourcesHtml = `
            <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.95); z-index: 1000; display: flex; flex-direction: column; justify-content: center; align-items: center; backdrop-filter: blur(20px);">
                <div style="background: rgba(52,152,219,0.9); padding: 30px; border-radius: 15px; max-width: 400px; width: 90%; max-height: 80vh; overflow-y: auto;">
                    <h3 style="color: white; margin-bottom: 20px; text-align: center;">🌐 Free Music Sources</h3>
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                        <p style="color: rgba(255,255,255,0.9); text-align: center; font-size: 14px; margin-bottom: 15px;">
                            ${isOnline ? '🌐 Connected - Browse online sources' : '📴 Offline - Use local files only'}
                        </p>
                    </div>
                    ${freeSources.map(source => `
                        <div style="background: ${source.color}20; border: 1px solid ${source.color}; border-radius: 10px; padding: 15px; margin-bottom: 15px; cursor: pointer; transition: all 0.3s; position: relative;"
                             onmouseover="this.style.background='${source.color}40'; this.style.transform='translateY(-2px)'"
                             onmouseout="this.style.background='${source.color}20'; this.style.transform='translateY(0)'"
                             onclick="${source.offline ? 'this.parentElement.parentElement.parentElement.remove(); window.musicPlayer.loadOfflineDemos()' : `window.open('${source.url}', '_blank'); this.parentElement.parentElement.parentElement.remove()`}">
                            <div style="display: flex; align-items: center; margin-bottom: 10px;">
                                <span style="font-size: 24px; margin-right: 15px;">${source.icon}</span>
                                <div>
                                    <div style="color: white; font-size: 16px; font-weight: 600; margin-bottom: 5px;">${source.name}</div>
                                    <div style="color: rgba(255,255,255,0.7); font-size: 12px;">${source.description}</div>
                                    ${!source.offline ? `<div style="color: rgba(255,255,255,0.6); font-size: 11px; margin-top: 8px;">💡 Click to visit → Download MP3s → Add to player</div>` : `<div style="color: rgba(255,255,255,0.6); font-size: 11px; margin-top: 8px;">💡 Click to load demo tracks (No internet needed)</div>`}
                                </div>
                            </div>
                            ${!isOnline && !source.offline ? '<div style="position: absolute; top: 10px; right: 10px; background: rgba(255,255,255,0.2); color: #333; font-size: 10px; padding: 2px 6px; border-radius: 4px;">📴 Requires Internet</div>' : ''}
                        </div>
                    `).join('')}
                    <div style="margin-top: 20px; text-align: center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 14px;">Close</button>
                    </div>
                </div>
            </div>
        `;
        
        const sourcesDiv = document.createElement('div');
        sourcesDiv.innerHTML = sourcesHtml;
        document.body.appendChild(sourcesDiv);
        
        // Store reference for offline demo mode
        window.musicPlayer = this;
        
        // Add click outside to close
        sourcesDiv.addEventListener('click', (e) => {
            if (e.target === sourcesDiv) {
                sourcesDiv.remove();
            }
        });
    }
    
    loadOfflineDemos() {
        const demoSongs = [
            {
                title: "Offline Demo 1",
                artist: "Demo Artist",
                album: "Offline Demo Album",
                duration: "3:30",
                cover: "https://picsum.photos/seed/offline1/300/300.jpg",
                audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                id: 'offline-demo-1',
                source: 'offline-demo'
            },
            {
                title: "Offline Demo 2",
                artist: "Demo Artist",
                album: "Offline Demo Album",
                duration: "4:15",
                cover: "https://picsum.photos/seed/offline2/300/300.jpg",
                audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                id: 'offline-demo-2',
                source: 'offline-demo'
            },
            {
                title: "Offline Demo 3",
                artist: "Demo Artist",
                album: "Offline Demo Album",
                duration: "2:45",
                cover: "https://picsum.photos/seed/offline3/300/300.jpg",
                audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                id: 'offline-demo-3',
                source: 'offline-demo'
            }
        ];
        
        // Add demo songs to playlist
        demoSongs.forEach(song => {
            // Check if song already exists
            const exists = this.songs.find(s => s.title === song.title);
            if (!exists) {
                this.songs.push(song);
            }
        });
        
        // Update playlist display
        this.createPlaylist();
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
    
    browseLocalFiles() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'audio/*';
        fileInput.multiple = true;
        
        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            
            if (files.length === 0) {
                this.showToast('No files selected');
                return;
            }
            
            let addedCount = 0;
            let skippedCount = 0;
            
            files.forEach(file => {
                // Check if file already exists
                const existingSong = this.songs.find(song => 
                    song.title === file.name.replace(/\.[^/.]+$/, "") && song.source === 'local-file'
                );
                
                if (existingSong) {
                    skippedCount++;
                    return;
                }
                
                // Create song object
                const newSong = {
                    title: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
                    artist: file.name.replace(/\.[^/.]+$/, ""), // Use filename as artist
                    album_name: "Local File",
                    duration: "Unknown",
                    audioUrl: URL.createObjectURL(file),
                    id: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    source: 'local-file',
                    fileName: file.name,
                    fileSize: this.formatFileSize(file.size),
                    dateAdded: new Date().toISOString()
                };
                
                this.songs.push(newSong);
                addedCount++;
                
                // Save to localStorage for persistence
                this.saveLocalFiles();
            });
            
            // Update playlist display
            this.createPlaylist();
            
            // Show result message
            if (addedCount > 0) {
                this.showToast(`✅ Added ${addedCount} song${addedCount > 1 ? 's' : ''} to library!`);
            }
            if (skippedCount > 0) {
                this.showToast(`⚠️ ${skippedCount} duplicate${skippedCount > 1 ? 's' : ''} skipped`);
            }
            
            // Add to playlist if empty
            if (this.songs.length > 0 && this.currentSongIndex === 0 && !this.isPlaying) {
                this.loadSong(0);
            }
        });
        
        fileInput.click();
    }
    
    saveLocalFiles() {
        // Save only local files to localStorage
        const localFiles = this.songs.filter(song => song.source === 'local-file');
        const filesToSave = localFiles.map(song => ({
            title: song.title,
            artist: song.artist,
            album_name: song.album_name,
            duration: song.duration,
            id: song.id,
            source: song.source,
            fileName: song.fileName,
            fileSize: song.fileSize,
            dateAdded: song.dateAdded
            // Note: audioUrl (blob URL) is not saved as it's temporary
        }));
        
        localStorage.setItem('musicPlayerLocalFiles', JSON.stringify(filesToSave));
    }
    
    loadLocalFiles() {
        try {
            const saved = localStorage.getItem('musicPlayerLocalFiles');
            if (saved) {
                const savedFiles = JSON.parse(saved);
                
                // Add saved files to songs array (but without audioUrl since blob URLs expire)
                savedFiles.forEach(savedFile => {
                    // Check if already exists
                    const exists = this.songs.find(song => song.id === savedFile.id);
                    if (!exists) {
                        // Add with placeholder audioUrl - user will need to re-browse for actual playback
                        this.songs.push({
                            ...savedFile,
                            audioUrl: null, // Will be updated when file is browsed again
                            needsFile: true // Flag to show this needs the actual file
                        });
                    }
                });
                
                if (savedFiles.length > 0) {
                    this.showToast(`📁 Loaded ${savedFiles.length} saved songs from library`);
                }
            }
        } catch (error) {
            console.error('Error loading local files:', error);
        }
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize the music player when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});
