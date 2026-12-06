# Song Finder
This project inspiration came from this [Youtube Video](https://www.youtube.com/watch?v=a0CVCcb0RJM&t=74s). This project basically listen to the audio running in the background of your system and find the top relevant audio from its database. For downloading and processing video i used yt-dlp.

The resource used in this projects:
- [Ezmir 2003](https://www.studocu.com/in/document/the-shri-ram-school/computer-science-sl/ismir-2003-shazam-research-paper/115296524?sid=e9d5fa14-9851-4f37-941e-65fcb47f47831796550050) 
- [audio fingerprinting](https://hajim.rochester.edu/ece/sites/zduan/teaching/ece472/projects/2019/AudioFingerprinting.pdf) 

## Storing Song Pipeline
```mermaid
flowchart TD
    subgraph Ingestion ["1. Ingestion and Conversion"]
        direction LR
        Client(["Client"]) -->|"YouTube URL"| Srv["Server"]
        Srv -->|"yt-dlp"| MP3[("MP3 File")]
        MP3 -->|"Downsample"| WAV[("WAV File")]
    end

    subgraph SignalProcessing ["2. Signal Processing"]
        direction LR
        WAVIn["WAV Audio"] -->|"50% Overlap"| Chunk["Chunking Engine"]
        Chunk -->|"Hamming Window"| Smooth["Smoothed Chunks"]
        Smooth -->|"STFT"| Spec["Spectrogram"]
    end

    subgraph Fingerprinting ["3. Fingerprinting and Storage"]
        direction LR
        Peaks["Peaks: Anchors + 3-5 Targets"] -->|"Anchor-Target Matrix"| ConstMap["Constellation Map"]
        ConstMap -->|"Hash: AnchorFreq + TargetFreq + DeltaTime"| Hasher["Hash Generator"]
        Hasher -->|"Key: Hash | Value: SongName + AnchorTime"| DB[("Persistent Storage")]
    end

    Ingestion --> SignalProcessing
    Spec --> Peaks
    SignalProcessing --> Fingerprinting
```

## Requirement to run this project
docker, nodejs

## To run this
```
npm run dev:api  // For running server
npm run dev:web  // For running client
```