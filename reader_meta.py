"""Add the reader's real URL, summary and source attribution when building locally."""
from html import escape, unescape
import json
import re

SITE_ROOT = 'https://aipmandy.github.io/how-to-survive-unemployment/'
AUTHOR = {'@type': 'Person', 'name': 'AI酋长Andy', 'url': 'https://metaver.vip/'}
PUBLISHER = {'@type': 'Organization', 'name': '星觉科技', 'url': 'https://www.a6no1.cn/'}
CREDIT = '<div class="brand-footer-links" style="font-size:12px;opacity:.82;text-align:center;padding:12px 16px;margin-top:16px;line-height:1.6;">AI酋长Andy · 微信 AIPMAndy · <a href="https://www.a6no1.cn/" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">星觉科技</a> · <a href="https://metaver.vip/" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;">个人官网</a></div>'
PREVIEW = 'https://aipmandy.github.io/how-to-survive-unemployment/assets/social-preview-a.png'


def reader_html(source, relative):
    """Apply once to each freshly rendered chapter, then write its final HTML."""
    name = unescape(re.search(r'<title>(.*?)</title>', source, re.S).group(1)).strip()
    url = SITE_ROOT + relative
    summary = re.search(r'<meta name="description" content="([^"]*)"', source)
    if summary:
        description = unescape(summary.group(1))
    else:
        first = re.search(r'<p\b[^>]*>(.*?)</p>', source, re.S)
        description = unescape(re.sub('<[^>]+>', '', first.group(1))).strip()[:145] if first else name
    meta = []
    if not summary:
        meta.append('<meta name="description" content="' + escape(description) + '">')
    if 'rel="canonical"' not in source:
        meta.append('<link rel="canonical" href="' + url + '">')
    for key, value in [('type', 'article'), ('url', url), ('image', PREVIEW),
                       ('title', name), ('description', description), ('locale', 'zh_CN')]:
        if 'property="og:' + key + '"' not in source:
            meta.append('<meta property="og:' + key + '" content="' + escape(value) + '">')
    page = {'@context': 'https://schema.org', '@type': 'WebPage', 'url': url,
            'name': name, 'description': description, 'inLanguage': 'zh-CN',
            'author': AUTHOR, 'publisher': PUBLISHER}
    meta.append('<script type="application/ld+json">' +
                json.dumps(page, ensure_ascii=False).replace('<', '\\u003c') + '</script>')
    if 'class="brand-footer-links"' not in source:
        source = source.replace('</footer>', CREDIT + '</footer>', 1)
    return source.replace('</head>', '\n'.join(meta) + '\n</head>', 1)
