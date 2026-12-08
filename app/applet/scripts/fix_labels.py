import os

files = [
    '/src/components/ParentRegistrationModal.tsx',
    '/src/components/ParentPortal.tsx'
]

replacements = {
    'Specify exact Ethiopian Grade/Level (መደበኛ የክፍል ደረጃ):': '{getSubSelectorPrompts(language).natGradePrompt}',
    'Select International Curriculum (ዓለም አቀፍ ካሪኩለም):': '{getSubSelectorPrompts(language).intlCurrPrompt}',
    'Write exact grade / year level (ትክክለኛ ክፍል ወይም የዓመት ደረጃ ይፃፉ):': '{getSubSelectorPrompts(language).intlGradePrompt}',
    'Select Exam Grade (የፈተና ክፍል):': '{getSubSelectorPrompts(language).natExamPrompt}',
    'Select International Curriculum (ለቼክፖይንት ካሪኩለም):': '{getSubSelectorPrompts(language).checkpointPrompt}',
    'Write exact grade / check-point level (የፈተና ደረጃ ይፃፉ):': '{getSubSelectorPrompts(language).checkpointGradePrompt}'
}

for rel_path in files:
    path = '/app/applet' + rel_path if not rel_path.startswith('/app') else rel_path
    if not os.path.exists(path):
        # try root relative
        path = rel_path.lstrip('/')
    if not os.path.exists(path):
        print(f"File not found: {path}")
        continue
    
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    changed = False
    for old, new in replacements.items():
        if old in content:
            content = content.replace(old, new)
            changed = True
            print(f"Replaced '{old}' in {path}")
            
    if changed:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Successfully updated {path}")
