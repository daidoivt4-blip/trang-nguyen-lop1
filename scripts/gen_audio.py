import asyncio
import os
import edge_tts

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio")
os.makedirs(OUT_DIR, exist_ok=True)

VOICE = "vi-VN-HoaiMyNeural"
RATE = "-6%"

SCRIPTS = {
    "q01a": "Tiếng nào có âm a? Đáp án A: bò. Đáp án B: cò. Đáp án C: cá. Đáp án D: hổ.",
    "q01b": "Từ nào là tên một con vật? Đáp án A: rổ. Đáp án B: rá. Đáp án C: rùa. Đáp án D: rửa.",
    "q01c": "Tiếng nào có âm e? Đáp án A: mẹ. Đáp án B: chị. Đáp án C: bà. Đáp án D: bố.",
    "q02a": "Từ nào là tên một loại củ? Đáp án A: nghệ. Đáp án B: nghe. Đáp án C: nghé. Đáp án D: nghề.",
    "q02b": "Từ nào là tên một loại quả? Đáp án A: mí. Đáp án B: me. Đáp án C: mũ. Đáp án D: mẹ.",
    "q03a": "Bạn gà và bạn thỏ che đi các chữ cái nào? Con hãy quan sát bức tranh và chọn đáp án đúng nhé.",
    "q04a": "Tên đồ vật nào có vần ên? Con hãy quan sát bốn bức tranh A, B, C, D để chọn đáp án đúng nhé.",
    "q04b": "Tên đồ vật nào có âm ua? Con hãy quan sát bốn bức tranh A, B, C, D để chọn đáp án đúng nhé.",
    "q05a": "Câu nào chứa tiếng có vần át? Đáp án A: Mẹ đan khăn cho bé. Đáp án B: Bố cất mũ ở tủ. Đáp án C: Bé bật đèn cho bà. Đáp án D: Bà quạt mát cho bé.",
    "q05b": "Câu nào chứa tiếng có vần an? Đáp án A: Bà đi chợ mua lê. Đáp án B: Mẹ mua khăn cho bé. Đáp án C: Bà bổ lê cho bé. Đáp án D: Bé đàn cho bố nghe.",
    "q05c": "Câu nào chứa tiếng có vần ăn? Đáp án A: Bố mua đàn cho bé. Đáp án B: Bé cất khăn cho mẹ. Đáp án C: Bà quét nhà, quét sân. Đáp án D: Mẹ rửa bát trên sân.",
    "q06a": "Chú bò có thể ghép với đáp án nào để tạo thành câu đúng? Đáp án A: mổ hạt ngô trên sân. Đáp án B: mò cá, mò cua. Đáp án C: ăn cỏ ở bờ đê. Đáp án D: bò trên lá sen.",
    "q06b": "Chú gà có thể ghép với đáp án nào để tạo thành câu đúng? Đáp án A: mò cá, mò cua. Đáp án B: bò trên lá sen. Đáp án C: sủa rất to. Đáp án D: mổ hạt ngô trên sân.",
    "q07a": "Câu nào mô tả đúng hình ảnh sau? Đáp án A: Bạn Nga vẽ nhà sàn. Đáp án B: Bạn Nga vẽ quả đu đủ. Đáp án C: Bạn Nga vẽ lá cờ đỏ. Đáp án D: Bạn Nga vẽ nhà đỏ.",
    "q07b": "Câu nào mô tả đúng hình ảnh sau? Đáp án A: Bạn An vẽ chú ngựa vằn. Đáp án B: Bạn An vẽ chú ngựa đen. Đáp án C: Bạn An vẽ chú bò sữa. Đáp án D: Bạn An vẽ chú dê đen.",
    "q08a": "Điền chữ thích hợp vào chỗ trống sau: quả, chấm chấm, ơ. Đáp án A: chữ bờ. Đáp án B: chữ dờ. Đáp án C: chữ đờ. Đáp án D: chữ mờ.",
    "q09a": "Điền gờ đơn, hoặc gờ ghép thích hợp vào chỗ trống: Bố đặt bể cá trên kệ, chấm chấm, ỗ.",
    "q09b": "Điền gờ đơn, hoặc gờ ghép thích hợp vào chỗ trống: Bố lên phố mua bộ bàn, chấm chấm, ế.",
    "q10a": "Chọn từ trong ngoặc: cam, nho, me, điền vào chỗ trống sau: Tớ là quả, chấm chấm.",
    "q10b": "Chọn từ trong ngoặc: na, nho, cam, điền vào chỗ trống sau: Tớ là quả, chấm chấm.",
    "q11a": "Điền lờ, hoặc nờ thích hợp vào chỗ trống: Chị Thư và Hà quét, chấm chấm, á trên sân.",
    "q12a": "Điền số thích hợp vào chỗ trống: Ô chữ trên có tất cả bao nhiêu từ chỉ con vật?",
    "q12b": "Điền số thích hợp vào chỗ trống: Ô chữ trên có tất cả bao nhiêu từ chỉ con vật?",
    "q13a": "Hãy ghép hình ảnh với tên con vật thích hợp: khỉ, cò, gà.",
    "q13b": "Hãy ghép hình ảnh với tên đồ vật thích hợp: xe, ghế, tủ.",
    "q14a": "Hãy ghép hai tiếng với nhau để tạo thành từ chỉ đức tính: thật, nết, cần; ghép với: na, thà, cù.",
    "q14b": "Hãy ghép hai tiếng với nhau để tạo thành từ chỉ quả: bí, cà, đu; ghép với: chua, ngô, đủ.",
    "q15a": "Hãy ghép âm ưa, ia, ua, với tên loài cây trong hình chứa âm tương ứng.",
    "q15b": "Hãy ghép vần en, ăn, an, với tên đồ vật trong hình chứa vần tương ứng.",
    "q16a": "Hãy ghép hình ảnh với câu mô tả tương ứng: Chị cho bé quả khế. Chị cho bé quả lê. Chị cho bé quả na.",
    "q16b": "Hãy ghép hình ảnh với câu mô tả tương ứng: Chú thỏ ở trên sân. Đàn gà đi trên sân. Chú chó sủa trên sân.",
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
    "q24a": "Chọn từ thích hợp điền vào chỗ trống: Đây là cái, chấm chấm.",
    "q25a": "Chọn từ thích hợp điền vào chỗ trống: Đây là con, chấm chấm.",
    "q25b": "Chọn từ thích hợp điền vào chỗ trống: Đây là cây, chấm chấm.",
    "q26a": "Chọn đáp án thích hợp điền vào chỗ trống: Tên hai con vật trên có chung âm gì?",
    "q26b": "Chọn vần thích hợp điền vào chỗ trống: Các từ ngữ san sẻ, bạn thân, bàn ăn, có chung vần gì?",
    "q27a": "Chọn đáp án thích hợp điền vào chỗ trống: Tên hai đồ vật trên có chung âm gì?",
    "q27b": "Chọn vần thích hợp điền vào chỗ trống: Các từ ngữ chăn màn, khăn mặt, che chắn, có chung vần gì?",
    "q28a": "Chọn từ ngữ thích hợp điền vào chỗ trống: Trong hình trên có từ ngữ nào viết sai chính tả, và sửa lại là gì?",
    "q28b": "Chọn từ ngữ thích hợp điền vào chỗ trống: Trong hình trên có từ ngữ nào viết sai chính tả, và sửa lại là gì?",
    "q29a": "Chọn từ thích hợp điền vào chỗ trống: Chị Thư đưa, chấm chấm, chè cho Thơ ăn.",
    "q30a": "Đuổi hình bắt chữ: Đây là gì?",
    "q30b": "Đuổi hình bắt chữ: Đây là gì?",
}


async def gen_one(sem, qid, text):
    out_path = os.path.join(OUT_DIR, f"{qid}.mp3")
    async with sem:
        for attempt in range(5):
            try:
                comm = edge_tts.Communicate(text, VOICE, rate=RATE)
                await asyncio.wait_for(comm.save(out_path), timeout=65.0)
                sz = os.path.getsize(out_path)
                if sz < 2000:
                    raise RuntimeError(f"Small file: {sz}")
                print(f"OK {qid}: {sz} bytes", flush=True)
                await asyncio.sleep(0.4)
                return sz
            except Exception as e:
                print(f"Retry {attempt+1} for {qid}: {type(e).__name__}: {e}", flush=True)
                if attempt == 4:
                    raise
                await asyncio.sleep(2.5 * (attempt + 1))


async def main():
    import sys
    shard = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    num_shards = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    all_items = list(SCRIPTS.items())
    my_items = all_items[shard::num_shards]
    print(f"Shard {shard}/{num_shards}: processing {len(my_items)} items", flush=True)
    sem = asyncio.Semaphore(2)
    tasks = [gen_one(sem, qid, txt) for qid, txt in my_items]
    sizes = await asyncio.gather(*tasks)
    print(f"DONE shard {shard}: {len(sizes)} files, {sum(sizes)/1024/1024:.2f} MB", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
