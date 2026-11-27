"""Generate the reviewed reference skeletons. Edit titles/notes in this source, then rerun."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'src' / 'data' / 'mysteries'
BASE = 'https://www.vatican.va/special/rosary/documents/misteri_{}_en.html'
GROUPS = {
    'joyful': ('gaudiosi', [
        ('The Annunciation', '圣母领报', '聖母領報', 'Luke 1:26-27'),
        ('The Visitation', '圣母往见圣妇依撒伯尔', '聖母往見聖婦依撒伯爾', 'Luke 1:39-42'),
        ('The Nativity', '耶稣诞生', '耶穌誕生', 'Luke 2:1-7'),
        ('The Presentation in the Temple', '圣母献耶稣于圣殿', '聖母獻耶穌於聖殿', 'Luke 2:21-24'),
        ('The Finding of Jesus in the Temple', '圣母在圣殿寻获耶稣', '聖母在聖殿尋獲耶穌', 'Luke 2:41-47'),
    ]),
    'luminous': ('luminosi', [
        ('The Baptism in the Jordan', '耶稣在约旦河受洗', '耶穌在約旦河受洗', 'Matthew 3:16-17'),
        ('The Wedding at Cana', '耶稣在加纳婚宴显现第一个神迹', '耶穌在加納婚宴顯現第一個神蹟', 'John 2:1-5'),
        ('The Proclamation of the Kingdom', '耶稣宣讲天国福音', '耶穌宣講天國福音', 'Mark 1:15'),
        ('The Transfiguration', '耶稣显圣容', '耶穌顯聖容', 'Matthew 17:1-2'),
        ('The Institution of the Eucharist', '耶稣建立圣体圣事', '耶穌建立聖體聖事', 'Matthew 26:26'),
    ]),
    'sorrowful': ('dolorosi', [
        ('The Agony in the Garden', '耶稣山园祈祷', '耶穌山園祈禱', 'Matthew 26:36-39'),
        ('The Scourging at the Pillar', '耶稣受鞭笞', '耶穌受鞭笞', 'Matthew 27:26'),
        ('The Crowning with Thorns', '耶稣受茨冠之苦', '耶穌受茨冠之苦', 'Matthew 27:27-29'),
        ('The Carrying of the Cross', '耶稣背负十字架', '耶穌背負十字架', 'Mark 15:21-22'),
        ('The Crucifixion', '耶稣被钉十字架', '耶穌被釘十字架', 'Luke 23:33-46'),
    ]),
    'glorious': ('gloriosi', [
        ('The Resurrection', '耶稣复活', '耶穌復活', 'Luke 24:1-5'),
        ('The Ascension', '耶稣升天', '耶穌升天', 'Mark 16:19'),
        ('The Descent of the Holy Spirit', '圣神降临', '聖神降臨', 'Acts 2:1-4'),
        ('The Assumption of Mary', '圣母蒙召升天', '聖母蒙召升天', 'Luke 1:48-49'),
        ('The Coronation of Mary', '圣母荣获天堂之后冠冕', '聖母榮獲天堂之後冠冕', 'Revelation 12:1'),
    ]),
}

for group, (slug, entries) in GROUPS.items():
    items = []
    for order, (english, hans, hant, reference) in enumerate(entries, 1):
        thematic = group == 'glorious' and order >= 4
        items.append({
            'id': f'{group}-{order}', 'order': order, 'groupId': group,
            'title': {'en': english, 'zh-Hans': hans, 'zh-Hant': hant},
            'scriptureReferences': [reference],
            'referenceType': 'thematic' if thematic else 'direct-narrative',
            'meditationSummary': None,
            'source': BASE.format(slug),
            'reviewStatus': 'needs-review',
            'reviewNotes': ('The cited passage is a thematic meditation reference, not a direct biblical account of this event. Chinese titles await linguistic review.' if thematic else 'Reference checked against the Holy See mystery page; Chinese titles await linguistic review.'),
        })
    (ROOT / f'{group}.json').write_text(json.dumps(items, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
