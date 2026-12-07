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

## Querying Matching Song Pipeline
```mermaid
flowchart TD
    subgraph Capture["1. Audio Capture and Preprocessing"]
        C1["Client Audio (15s)"] --> C2["Downsize and Save .wav"]
        C2 --> C3["Chunk 50% Overlap + Hamming Window"]
    end

    subgraph Fingerprint["2. Spectrogram and Fingerprinting"]
        F1["Generate Spectrograms"] --> F2["Detect Local Peaks"]
        F2 --> F3["Select Anchor and 3-5 Target Peaks (Target Freq > Anchor Freq)"]
        F3 --> F4["Compute Hashes: Hash(AnchorFreq, TargetFreq, DeltaTime)"]
    end

    subgraph Storage["3. Constellation and Storage Query"]
        S1["User Constellation Map: Hash -> AnchorTime"]
        S2[("Persistent Storage")]
        S3["Fetch Matches: SongID, HashKey, AnchorTime"]
        S4["Group Records by SongID"]
    end

    subgraph Match["4. Alignment and Scoring"]
        M1["Time Offset Calculation: User Time vs Storage Time"]
        M2["Score Aggregation and Sort Descending"]
        M3["Return Best Matching Songs"]
    end

    Capture --> Fingerprint
    F4 --> S1
    S1 --> S2
    S2 --> S3
    S3 --> S4
    S1 --> M1
    S4 --> M1
    M1 --> M2
    M2 --> M3
```

## Prerequisites

* **Docker** (with Docker Compose)
* **Node.js**

## Local Setup & Run

Start the database and local cloud services:

```bash
docker compose up
```

Start the server and client in separate terminals:

```bash
npm run dev:api
npm run dev:web
```

## Stop Services

Stop the database and local cloud containers:

```bash
docker compose down
```