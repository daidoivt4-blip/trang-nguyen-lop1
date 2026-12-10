import os
import subprocess
import urllib.request
import wave
from piper.voice import PiperVoice

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "audio")
os.makedirs(OUT_DIR, exist_ok=True)

MODEL_DIR = "/tmp/piper_vi"
os.makedirs(MODEL_DIR, exist_ok=True)
ONNX_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx"
JSON_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx.json"
ONNX_PATH = os.path.join(MODEL_DIR, "vi_VN-vais1000-medium.onnx")
JSON_PATH = os.path.join(MODEL_DIR, "vi_VN-vais1000-medium.onnx.json")

if not os.path.exists(ONNX_PATH):
    print("Downloading VAIS-1000 Hanoi Northern Vietnamese female model...", flush=True)
    urllib.request.urlretrieve(ONNX_URL, ONNX_PATH)
    urllib.request.urlretrieve(JSON_URL, JSON_PATH)

SCRIPTS = {
    "q01a": "Tiếng nào có âm a? . Đáp án A, tiếng bò. . Đáp án Bê, tiếng cò. . Đáp án Xê, tiếng cá. . Đáp án Đê, tiếng hổ.",
    "q01b": "Từ nào là tên một con vật? . Đáp án A, từ rổ. . Đáp án Bê, từ rá. . Đáp án Xê, từ rùa. . Đáp án Đê, từ rửa.",
    "q01c": "Tiếng nào có âm e? . Đáp án A, tiếng mẹ. . Đáp án Bê, tiếng chị. . Đáp án Xê, tiếng bà. . Đáp án Đê, tiếng bố.",
    "q02a": "Từ nào là tên một loại củ? . Đáp án A, từ nghệ. . Đáp án Bê, từ nghe. . Đáp án Xê, từ nghé. . Đáp án Đê, từ nghề.",
    "q02b": "Từ nào là tên một loại quả? . Đáp án A, từ mí. . Đáp án Bê, từ me. . Đáp án Xê, từ mũ. . Đáp án Đê, từ mẹ.",
    "q03a": "Bạn gà và bạn thỏ che đi các chữ cái nào? . Con hãy quan sát bức tranh và chọn đáp án đúng nhé.",
    "q04a": "Tên đồ vật nào có vần ên? . Con hãy quan sát bốn bức tranh A, Bê, Xê, Đê để chọn đáp án đúng nhé.",
    "q04b": "Tên đồ vật nào có âm ua? . Con hãy quan sát bốn bức tranh A, Bê, Xê, Đê để chọn đáp án đúng nhé.",
    "q05a": "Câu nào chứa tiếng có vần át? . Đáp án A: Mẹ đan khăn cho bé. . Đáp án Bê: Bố cất mũ ở tủ. . Đáp án Xê: Bé bật đèn cho bà. . Đáp án Đê: Bà quạt mát cho bé.",
    "q05b": "Câu nào chứa tiếng có vần an? . Đáp án A: Bà đi chợ mua lê. . Đáp án Bê: Mẹ mua khăn cho bé. . Đáp án Xê: Bà bổ lê cho bé. . Đáp án Đê: Bé đàn cho bố nghe.",
    "q05c": "Câu nào chứa tiếng có vần ăn? . Đáp án A: Bố mua đàn cho bé. . Đáp án Bê: Bé cất khăn cho mẹ. . Đáp án Xê: Bà quét nhà, quét sân. . Đáp án Đê: Mẹ rửa bát trên sân.",
    "q06a": "Chú bò có thể ghép với đáp án nào để tạo thành câu đúng? . Đáp án A: mổ hạt ngô trên sân. . Đáp án Bê: mò cá, mò cua. . Đáp án Xê: ăn cỏ ở bờ đê. . Đáp án Đê: bò trên lá sen.",
    "q06b": "Chú gà có thể ghép với đáp án nào để tạo thành câu đúng? . Đáp án A: mò cá, mò cua. . Đáp án Bê: bò trên lá sen. . Đáp án Xê: sủa rất to. . Đáp án Đê: mổ hạt ngô trên sân.",
    "q07a": "Câu nào mô tả đúng hình ảnh sau? . Đáp án A: Bạn Nga vẽ nhà sàn. . Đáp án Bê: Bạn Nga vẽ quả đu đủ. . Đáp án Xê: Bạn Nga vẽ lá cờ đỏ. . Đáp án Đê: Bạn Nga vẽ nhà đỏ.",
    "q07b": "Câu nào mô tả đúng hình ảnh sau? . Đáp án A: Bạn An vẽ chú ngựa vằn. . Đáp án Bê: Bạn An vẽ chú ngựa đen. . Đáp án Xê: Bạn An vẽ chú bò sữa. . Đáp án Đê: Bạn An vẽ chú dê đen.",
    "q08a": "Điền chữ thích hợp vào chỗ trống sau: quả, chấm chấm, ơ. . Đáp án A: chữ bờ. . Đáp án Bê: chữ dờ. . Đáp án Xê: chữ đờ. . Đáp án Đê: chữ mờ.",
    "q09a": "Điền gờ đơn, hoặc gờ ghép thích hợp vào chỗ trống. . Bố đặt bể cá trên kệ, chấm chấm, ỗ.",
    "q09b": "Điền gờ đơn, hoặc gờ ghép thích hợp vào chỗ trống. . Bố lên phố mua bộ bàn, chấm chấm, ế.",
    "q10a": "Chọn từ trong ngoặc: cam, nho, me, điền vào chỗ trống sau. . Tớ là quả, chấm chấm.",
    "q10b": "Chọn từ trong ngoặc: na, nho, cam, điền vào chỗ trống sau. . Tớ là quả, chấm chấm.",
    "q11a": "Điền lờ, hoặc nờ thích hợp vào chỗ trống. . Chị Thư và Hà quét, chấm chấm, á trên sân.",
    "q12a": "Điền số thích hợp vào chỗ trống. . Ô chữ trên có tất cả bao nhiêu từ chỉ con vật?",
    "q12b": "Điền số thích hợp vào chỗ trống. . Ô chữ trên có tất cả bao nhiêu từ chỉ con vật?",
    "q13a": "Hãy ghép hình ảnh với tên con vật thích hợp: khỉ, cò, gà.",
    "q13b": "Hãy ghép hình ảnh với tên đồ vật thích hợp: xe, ghế, tủ.",
    "q14a": "Hãy ghép hai tiếng với nhau để tạo thành từ chỉ đức tính: thật, nết, cần; ghép với: na, thà, cù.",
    "q14b": "Hãy ghép hai tiếng với nhau để tạo thành từ chỉ quả: bí, cà, đu; ghép với: chua, ngô, đủ.",
    "q15a": "Hãy ghép âm ưa, ia, ua, với tên loài cây trong hình chứa âm tương ứng.",
    "q15b": "Hãy ghép vần en, ăn, an, với tên đồ vật trong hình chứa vần tương ứng.",
    "q16a": "Hãy ghép hình ảnh với câu mô tả tương ứng. . Chị cho bé quả khế. . Chị cho bé quả lê. . Chị cho bé quả na.",
    "q16b": "Hãy ghép hình ảnh với câu mô tả tương ứng. . Chú thỏ ở trên sân. . Đàn gà đi trên sân. . Chú chó sủa trên sân.",
    "q17a": "Em hãy xếp các tiếng: cờ, bí, quà, ghế, đá, cà, vào hai nhóm: Tiếng có thanh sắc, và Tiếng có thanh huyền.",
    "q17b": "Em hãy xếp các tiếng: xã, đỗ, vở, mũ, rổ, cỏ, vào hai nhóm: Tiếng có thanh hỏi, và Tiếng có thanh ngã.",
    "q18a": "Em hãy xếp các tiếng: cát, đạt, đan, màn, phạt, ngan, bản, nhát, vào hai nhóm: Tiếng có vần an, và Tiếng có vần át.",
    "q19a": "Em hãy xếp các từ ngữ: gà rán, giản dị, nhà sàn, cần cù, nhân dân, quả mận, sân nhà, bàn ghế, vào hai nhóm: Từ ngữ chứa tiếng có vần ân, và Từ ngữ chứa tiếng có vần an.",
    "q20a": "Em hãy xếp các câu sau vào hai nhóm: Câu chứa tiếng có vần ét, và Câu chứa tiếng có vần ết.",
    "q20b": "Em hãy xếp các câu sau vào hai nhóm: Câu chứa tiếng có ia, và Câu chứa tiếng có ua.",
    "q21a": "Sắp xếp các chữ: ê, mờ, ô, á, theo đúng thứ tự xuất hiện trong bảng chữ cái.",
    "q22a": "Sắp xếp các tiếng sau thành câu hoàn chỉnh: phi, rô, Mẹ, cá, rán.",
    "q22b": "Sắp xếp các tiếng sau thành câu hoàn chỉnh: Trí, bắn, trên, bi, sân.",
    "q23a": "Sắp xếp các chữ thành từ ngữ chỉ đồ vật trong tranh.",
    "q23b": "Sắp xếp các chữ thành từ ngữ chỉ hoạt động trong tranh.",
    "q24a": "Chọn từ thích hợp điền vào chỗ trống. . Đây là cái, chấm chấm.",
    "q25a": "Chọn từ thích hợp điền vào chỗ trống. . Đây là con, chấm chấm.",
    "q25b": "Chọn từ thích hợp điền vào chỗ trống. . Đây là cây, chấm chấm.",
    "q26a": "Chọn đáp án thích hợp điền vào chỗ trống. . Tên hai con vật trên có chung âm gì?",
    "q26b": "Chọn vần thích hợp điền vào chỗ trống. . Các từ ngữ san sẻ, bạn thân, bàn ăn, có chung vần gì?",
    "q27a": "Chọn đáp án thích hợp điền vào chỗ trống. . Tên hai đồ vật trên có chung âm gì?",
    "q27b": "Chọn vần thích hợp điền vào chỗ trống. . Các từ ngữ chăn màn, khăn mặt, che chắn, có chung vần gì?",
    "q28a": "Chọn từ ngữ thích hợp điền vào chỗ trống. . Trong hình trên có từ ngữ nào viết sai chính tả, và sửa lại là gì?",
    "q28b": "Chọn từ ngữ thích hợp điền vào chỗ trống. . Trong hình trên có từ ngữ nào viết sai chính tả, và sửa lại là gì?",
    "q29a": "Chọn từ thích hợp điền vào chỗ trống. . Chị Thư đưa, chấm chấm, chè cho Thơ ăn.",
    "q30a": "Đuổi hình bắt chữ: Đây là gì?",
    "q30b": "Đuổi hình bắt chữ: Đây là gì?",
}


def synthesize_wav(voice, text, wav_path):
    # Support both piper-tts 1.2.x (synthesize(text, wav_file, ...)) and 1.3+/1.4+ (SynthesisConfig / synthesize_wav)
    import inspect
    sig = inspect.signature(voice.synthesize)
    if "wav_file" in sig.parameters:
        with wave.open(wav_path, "wb") as wf:
            voice.synthesize(text, wf, length_scale=1.24, sentence_silence=0.45)
    else:
        from piper.config import SynthesisConfig
        cfg = SynthesisConfig(length_scale=1.24)
        with wave.open(wav_path, "wb") as wf:
            if hasattr(voice, "synthesize_wav"):
                voice.synthesize_wav(text, wf, syn_config=cfg)
            else:
                first = True
                for chunk in voice.synthesize(text, syn_config=cfg):
                    if first:
                        wf.setnchannels(chunk.sample_channels)
                        wf.setsampwidth(chunk.sample_width)
                        wf.setframerate(chunk.sample_rate)
                        first = False
                    wf.writeframes(chunk.audio_int16_bytes)


def main():
    voice = PiperVoice.load(ONNX_PATH, config_path=JSON_PATH)
    tot_bytes = 0
    for qid, text in SCRIPTS.items():
        wav_path = f"/tmp/{qid}.wav"
        mp3_path = os.path.join(OUT_DIR, f"{qid}.mp3")
        # Split sentences cleanly with 0.35s silence for natural teacher pacing
        parts = [p.strip() for p in text.split(" . ") if p.strip()]
        part_wavs = []
        for idx, p in enumerate(parts):
            pw = f"/tmp/{qid}_{idx}.wav"
            synthesize_wav(voice, p, pw)
            part_wavs.append(pw)

        # Concatenate WAV parts with 350ms silence between sentences and encode to crisp 64kbps MP3
        with wave.open(part_wavs[0], "rb") as w0:
            params = w0.getparams()
            sr = w0.getframerate()
            sw = w0.getsampwidth()
            ch = w0.getnchannels()
        silence_bytes = b"\x00" * int(sr * 0.45) * sw * ch
        with wave.open(wav_path, "wb") as wout:
            wout.setparams(params)
            for idx, pw in enumerate(part_wavs):
                with wave.open(pw, "rb") as win:
                    wout.writeframes(win.readframes(win.getnframes()))
                if idx < len(part_wavs) - 1:
                    wout.writeframes(silence_bytes)

        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav_path, "-codec:a", "libmp3lame", "-b:a", "64k", mp3_path],
            check=True,
        )
        sz = os.path.getsize(mp3_path)
        assert sz > 2000, f"Too small: {qid} ({sz})"
        tot_bytes += sz
        print(f"OK {qid}: {sz} bytes", flush=True)

    print(f"ALL {len(SCRIPTS)} HANOI NORTHERN FEMALE MP3s READY ({tot_bytes/1024/1024:.2f} MB)!", flush=True)


if __name__ == "__main__":
    main()
