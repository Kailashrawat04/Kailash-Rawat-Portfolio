"""Refresh the website's skills, education, reading view and offline PDF from the public CV."""
from pathlib import Path
import subprocess, re
from base64 import b64encode
from html import escape as esc

root = Path(__file__).resolve().parents[1]
path = root / 'Kailash_Rawat_CV.pdf'
data = path.read_bytes()
if not data.startswith(b'%PDF-'):
    raise ValueError('Expected a PDF')
text = subprocess.check_output(['pdftotext', '-layout', str(path), '-'], text=True)
lines = [s.strip() for s in text.splitlines() if s.strip()]
name, role = lines[:2]
phone = ''
idx = 2
if re.fullmatch(r'[\d\s+\-()]{7,}', lines[idx]):
    phone = lines[idx]
    idx += 1
contact = lines[idx]
summary_start = idx + 1
city,email,git = re.split(r'\s{2,}',contact)
if '@' not in email or not git.startswith('github.com/'):
    raise ValueError("Check contact fields before refreshing the preview")
a,b,c = [lines.index(x) for x in ('TECHNICAL SKILLS','PROJECTS','EDUCATION & TRAINING')]
# A skill group can span several lines in the PDF. Only its first line
# contains a label in the left column.
skills=[]
for line in lines[a+1:b]:
    cols=re.split(r'\s{2,}',line,maxsplit=1)
    if len(cols)==2:
        skills.append(cols)
    elif skills:
        skills[-1][1]+=' '+line
    else:
        raise ValueError('Check the skill headings and column spacing.')
if len({label for label,_ in skills}) != len(skills):
    raise ValueError('The skill group headings must be unique.')
projects=[]
for line in lines[b+1:c]:
    cols=re.split(r'\s{2,}',line,maxsplit=1)
    if line.startswith('•'):
        projects[-1][2].append(line[1:].strip())
    elif len(cols)==2:
        projects.append((cols[0],cols[1],[]))
    else:
        projects[-1][2][-1]+=' '+line
education=[]
for line in lines[c+1:]:
    cols=re.split(r'\s{2,}',line,maxsplit=1)
    if len(cols)==2:
        education.append([cols[0],cols[1],''])
    else:
        education[-1][2]=line
if len(skills)<1 or len(projects)<1 or any(not bullets for _,_,bullets in projects):
    raise ValueError('The CV structure changed. Review its section headings.')
tel = re.sub(r'\s+', '', phone)
phone_html = f'\n    <div class="cv-phone"><a href="tel:{esc(tel)}">{esc(phone)}</a></div>' if phone else ''
out=[f'''<dialog id="resume" aria-labelledby="resume-title">
  <div class="cv-bar">
    <strong id="resume-title">Resume</strong>
    <a class="cv-open" href="./{path.name}" target="_blank" rel="noopener">Open PDF</a>
    <a id="cv-download" class="btn primary" href="data:application/pdf;base64,{b64encode(data).decode()}" download="{path.name}"><svg aria-hidden="true"><use href="#download"/></svg>Download PDF</a>
    <form method="dialog"><button type="submit" aria-label="Close resume" autofocus><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></form>
  </div>
  <div id="cv-hint" role="status"></div>
  <article class="cv-sheet" aria-label="{esc(name)} resume" tabindex="0">
    <h2>{esc(name)}</h2>
    <div class="cv-role">{esc(role)}</div>{phone_html}
    <div class="cv-links"><span>{esc(city)}</span><a href="mailto:{esc(email)}">{esc(email)}</a><a href="https://{esc(git)}" target="_blank" rel="noopener noreferrer">{esc(git)}</a></div>
    <p>{esc(" ".join(lines[summary_start:a]))}</p>
    <h3>Technical skills</h3>
    <dl>''']
for title,items in skills:
    out.append(f'      <div><dt>{esc(title)}</dt><dd>{esc(items)}</dd></div>')
out.append('    </dl>\n    <h3>Projects</h3>')
repos = {
    'VenueVerse': 'venueverse',
    'Finance Copilot': 'Finance-Copilot',
    'aim-simulator': 'aim-trainer-step1',
    'Tasky': 'tasky',
    'Agent Platform': 'agent-platform',
}
for title,kind,bullets in projects:
    heading=esc(title)
    if title in repos:
        heading=f'<a href="https://github.com/Kailashrawat04/{repos[title]}" target="_blank" rel="noopener noreferrer">{heading}</a>'
    out.append(f'    <section><h4>{heading}</h4><div class="cv-sub">{esc(kind)}</div><ul>')
    out.extend(f'      <li>{esc(item)}</li>' for item in bullets)
    out.append('    </ul></section>')
out.append('    <h3>Education &amp; training</h3>')
for item,date,extra in education:
    school=f'<div>{esc(extra)}</div>' if extra else ''
    out.append(f'    <section><h4>{esc(item)}</h4><div class="cv-sub">{esc(date)}</div>{school}</section>')
out.append('  </article>\n</dialog>')
index=root/'index.html'
before,after=index.read_text().split('<!-- cv-start -->')
tail=after.split('<!-- cv-end -->')[1]
# Reuse every skill from the same version of the CV. These small line
# illustrations are decorative. A new category gets the default icon.
icons={
    "Programming Languages": "M7 7l-5 5 5 5m10-10 5 5-5 5m-3-14-4 18",
    "Frontend": "M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 9h20M8 9v11M5 6.5h.1M8 6.5h.1",
    "Backend": "M4 3h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM4 14h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1ZM6.5 6.5h.1m-.1 11h.1M14 6.5h3.5m-3.5 11h3.5",
    "Databases": "M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0Zm0 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0",
    "AI & Emerging Tech": "M10 3c0 6-3 9-8 9 5 0 8 3 8 9 0-6 3-9 8-9-5 0-8-3-8-9ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5",
    "DevOps & Deployment": "M7 18H6a5 5 0 0 1-.3-10A7 7 0 0 1 19 9a4.5 4.5 0 1 1-.5 9H17m-5 3v-9m-3.5 3.5L12 12l3.5 3.5",
    "Testing & Tools": "M8 3h8m-6 0v6l-6 10a1.5 1.5 0 0 0 1.4 2h13.2a1.5 1.5 0 0 0 1.4-2L14 9V3M8 13h8",
    "CS Fundamentals": "M12 6c-3-2-6-2.5-10-2v15c4-.5 7 0 10 2 3-2 6-2.5 10-2V4c-4-.5-7 0-10 2Zm0 0v15",
    "3D Web": "M12 2l9 5v10l-9 5-9-5V7l9-5Zm-9 5 9 5 9-5m-9 5v10",
}
def skill_row(label, items):
    path=icons.get(label, icons["Programming Languages"])
    return (f'      <div><dt><svg aria-hidden="true" viewBox="0 0 24 24"><path d="{path}"/></svg>'
            f'{esc(label)}</dt><dd>{esc(items)}</dd></div>')
start, rest = before.split('<!-- skills-start -->')
end = rest.split('<!-- skills-end -->')[1]
skills_html='\n'.join(skill_row(*group) for group in skills)
before=start+'<!-- skills-start -->\n'+skills_html+'\n      <!-- skills-end -->'+end
# Keep the About section in step with Education & Training in the PDF.
rows=[]
for item,date,extra in education:
    title,school=item,extra
    if not school and ', ' in item:
        title,school=item.rsplit(', ',1)
    institution=f'<p>{esc(school)}</p>' if school else ''
    rows.append(f'    <li><span class="dates">{esc(date)}</span><strong>{esc(title)}</strong>{institution}</li>')
start,rest=before.split('<!-- education-start -->')
end=rest.split('<!-- education-end -->')[1]
before=start+'<!-- education-start -->\n'+'\n'.join(rows)+'\n    <!-- education-end -->'+end
index.write_text(before+'<!-- cv-start -->\n'+'\n'.join(out)+'\n<!-- cv-end -->'+tail)
print('Built reading view from',len(projects),'projects,',len(skills),'skill groups and',len(education),'education entries.')
