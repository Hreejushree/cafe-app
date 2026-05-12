import re
import os

def strip_file(path, regex):
    if not os.path.exists(path):
        return
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    content = re.sub(regex, '', content, flags=re.DOTALL)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

# Strip CSS comments
strip_file('../cafe-app/src/App.css', r'/\*.*?\*/')
