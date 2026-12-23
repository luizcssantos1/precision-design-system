import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
const tokens=JSON.parse(await readFile(new URL('../tokens/design.json',import.meta.url),'utf8'));
const themes=['dark','light'];
const accents=['blue','emerald','amber','mono'];
const densities=['comfortable','compact','mobile'];
async function setup(page, theme, accent, density){
  await page.goto('/playground/');
  await page.locator('#theme').selectOption(theme);
  await page.locator('#accent').selectOption(accent);
  await page.locator('#density').selectOption(density);
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await expect(page.locator('html')).toHaveAttribute('data-accent',accent);
  await expect(page.locator('html')).toHaveAttribute('data-density',density);
  await expect(page.locator('#swatches .swatch')).toHaveCount(10);
  await page.evaluate(()=>document.fonts.ready);
}
for(const theme of themes) for(const accent of accents) for(const density of densities){
  test(theme+' / '+accent+' / '+density+' | tokens, layout and accessibility',async({page},info)=>{
    await setup(page,theme,accent,density);
    const actual=await page.evaluate(()=>{
      const styles=getComputedStyle(document.documentElement);
      const button=document.querySelector('#primary');
      return {
        bg:styles.getPropertyValue('--bg-canvas').trim(),
        accent:styles.getPropertyValue('--accent-primary').trim(),
        density:styles.getPropertyValue('--control-height').trim(),
        touch:matchMedia('(pointer: coarse)').matches,
        height:button.getBoundingClientRect().height,
        overflow:document.documentElement.scrollWidth>window.innerWidth+1
      };
    });
    expect(actual.bg).toBe(tokens.themes[theme]['bg-canvas']);
    expect(actual.accent).toBe(tokens.accents[accent][theme]['accent-primary']);
    expect(actual.density).toBe(tokens.densities[density]['control-height']);
    expect(actual.height).toBeGreaterThanOrEqual(parseInt(tokens.densities[density][actual.touch?'touch-target':'control-height'],10));
    expect(actual.overflow).toBe(false);
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    await info.attach('axe-results',{body:JSON.stringify(results,null,2),contentType:'application/json'});
    expect(results.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
  });
}
test('buttons and loading / empty / error / ready transitions',async({page})=>{
  await page.goto('/playground/');
  for(const id of ['primary','secondary','ghost','danger']){
    await page.locator('#'+id).click();
    await expect(page.locator('#button-feedback')).toContainText('Ação demonstrativa');
  }
  await expect(page.getByRole('button',{name:'Desabilitado'})).toBeDisabled();
  await page.locator('#state').selectOption('loading');
  await expect(page.locator('#state-content')).toHaveAttribute('aria-busy','true');
  await expect(page.locator('#state-content .skeleton')).toHaveCount(3);
  await page.locator('#state').selectOption('empty');
  await page.getByRole('button',{name:'Criar exemplo'}).click();
  await expect(page.locator('#state-content')).toContainText('3 registros');
  await expect(page.locator('#state')).toBeFocused();
  await page.locator('#state').selectOption('error');
  await expect(page.locator('#state-content')).toContainText('Não foi possível');
  await page.getByRole('button',{name:'Tentar novamente'}).click();
  await expect(page.locator('#state-content')).toContainText('3 registros');
});
test('keyboard focus and reduced motion',async({page})=>{
  await page.goto('/playground/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Código e documentação'})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Referência de tokens'})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#theme')).toBeFocused();
  expect(await page.locator('#theme').evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--duration-fast').trim())).toBe('0ms');
  expect(await page.locator('#primary').evaluate(el=>getComputedStyle(el).transitionDuration.split(',').every(v=>parseFloat(v)===0))).toBe(true);
  await page.emulateMedia({reducedMotion:'no-preference'});
  expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(false);
  await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--duration-fast').trim())).toBe(tokens.common['duration-fast']);

});
test('nested dark theme override and button hover states',async({page})=>{
  await setup(page,'light','emerald','comfortable');
  const nested=await page.evaluate(()=>{
    const probe=document.createElement('div');
    probe.dataset.theme='dark';
    probe.dataset.accent='amber';
    document.body.append(probe);
    const style=getComputedStyle(probe);
    const res={
      bg:style.getPropertyValue('--bg-canvas').trim(),
      accent:style.getPropertyValue('--accent-primary').trim(),
      colorScheme:style.colorScheme
    };
    probe.remove();
    return res;
  });
  expect(nested.bg).toBe(tokens.themes.dark['bg-canvas']);
  expect(nested.accent).toBe(tokens.accents.amber.dark['accent-primary']);
  expect(nested.colorScheme).toBe('dark');
  await page.locator('#primary').hover();
  await expect.poll(async()=>{
    return await page.locator('#primary').evaluate(el=>{
      const s=getComputedStyle(el);
      const probe=document.createElement('span');
      probe.style.backgroundColor='var(--accent-hover)';
      el.parentElement.append(probe);
      const expected=getComputedStyle(probe).backgroundColor;
      probe.remove();
      return s.backgroundColor===expected&&s.borderTopColor===expected;
    });
  }).toBe(true);
  await page.locator('#danger').hover();
  await expect.poll(async()=>{
    return await page.locator('#danger').evaluate(el=>{
      const probe=document.createElement('span');
      probe.style.backgroundColor='var(--status-danger-hover-bg)';
      el.parentElement.append(probe);
      const expected=getComputedStyle(probe).backgroundColor;
      probe.remove();
      return getComputedStyle(el).backgroundColor===expected;
    });
  }).toBe(true);
});
test('choices, switch, keyboard tabs, and native dialog accessibility',async({page})=>{
  await page.goto('/playground/');
  await expect(page.locator('#demo-dialog')).toBeHidden();

  // Checkbox, radio, switch interactions
  const telemetry=page.locator('#opt-telemetry');
  await expect(telemetry).toBeChecked();
  await telemetry.uncheck();
  await expect(telemetry).not.toBeChecked();

  const alerts=page.getByRole('switch',{name:'Alertas em tempo real'});
  await expect(alerts).toBeChecked();
  await alerts.click();
  await expect(alerts).not.toBeChecked();

  const stageRadio=page.getByRole('radio',{name:'Homologação'});
  await stageRadio.check();
  await expect(stageRadio).toBeChecked();

  // Tabs keyboard navigation
  const tabOverview=page.getByRole('tab',{name:'Resumo'});
  const tabTokens=page.getByRole('tab',{name:'Tokens'});
  const tabA11y=page.getByRole('tab',{name:'Acessibilidade'});
  await tabOverview.focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabTokens).toBeFocused();
  await expect(tabTokens).toHaveAttribute('aria-selected','true');
  await expect(page.locator('#panel-tokens')).toBeVisible();
  await expect(page.locator('#panel-overview')).toBeHidden();
  await page.keyboard.press('End');
  await expect(tabA11y).toBeFocused();
  await expect(page.locator('#panel-a11y')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(tabOverview).toBeFocused();
  await expect(page.locator('#panel-overview')).toBeVisible();

  // Native dialog open, Axe audit while open, Escape close & focus restore
  const openBtn=page.locator('#open-dialog');
  await openBtn.click();
  await expect(page.locator('#demo-dialog')).toBeVisible();
  const dialogAxe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(dialogAxe.violations.map(v=>({id:v.id,impact:v.impact}))).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#demo-dialog')).toBeHidden();
  await expect(page.locator('#dialog-feedback')).toContainText('cancelado');
  await expect(openBtn).toBeFocused();

  // Reopen and confirm
  await openBtn.click();
  await page.locator('#confirm-dialog').click();
  await expect(page.locator('#demo-dialog')).toBeHidden();
  await expect(page.locator('#dialog-feedback')).toContainText('confirmada');
  await expect(openBtn).toBeFocused();
});
test('320px reflow (WCAG 1.4.10) has no horizontal overflow on playground, templates, and tokens page',async({page})=>{
  await page.setViewportSize({width:320,height:640});
  for(const path of ['/playground/','/tokens.html','/templates/web-app/']){
    await page.goto(path);
    await page.evaluate(()=>document.fonts.ready);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
    expect(overflow,path+' overflowed horizontally at 320px').toBe(false);
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(axe.violations.map(v=>({id:v.id,impact:v.impact})),path+' axe violations at 320px').toEqual([]);
  }
});
test('forced-colors active mode preserves control outlines and native choice rendering',async({page})=>{
  await page.emulateMedia({forcedColors:'active'});
  await page.goto('/playground/');
  expect(await page.evaluate(()=>matchMedia('(forced-colors: active)').matches)).toBe(true);
  const styles=await page.evaluate(()=>{
    const btn=getComputedStyle(document.querySelector('#primary'));
    const checkbox=getComputedStyle(document.querySelector('#opt-telemetry'));
    const activeTab=getComputedStyle(document.querySelector('#tab-overview'));
    return {
      btnBorderWidth:btn.borderTopWidth,
      btnBorderStyle:btn.borderTopStyle,
      checkboxAppearance:checkbox.appearance,
      tabBorderStyle:activeTab.borderTopStyle
    };
  });
  expect(styles.btnBorderStyle).toBe('solid');
  expect(parseFloat(styles.btnBorderWidth)).toBeGreaterThanOrEqual(1);
  expect(styles.checkboxAppearance).not.toBe('none');
  expect(styles.tabBorderStyle).toBe('solid');
  // OS Forced Colors overrides rendered colors to system Canvas/CanvasText, while getComputedStyle().color still reports author tokens.
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).disableRules(['color-contrast']).analyze();
  expect(axe.violations.map(v=>({id:v.id,impact:v.impact}))).toEqual([]);
});
test('token reference page (/tokens.html): dark/light toggle, audit table, and accessibility',async({page})=>{
  await page.goto('/tokens.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.getByText('FAIL',{exact:true})).toHaveCount(0);
  expect(await page.getByText('PASS',{exact:true}).count()).toBeGreaterThan(200);
  const axeDark=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(axeDark.violations.map(v=>({id:v.id,impact:v.impact}))).toEqual([]);
  await page.locator('#toggle-theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  const axeLight=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
  expect(axeLight.violations.map(v=>({id:v.id,impact:v.impact}))).toEqual([]);
});
for(const theme of themes) for(const accent of accents){
  test('@visual '+theme+' '+accent,async({page},info)=>{
    await setup(page,theme,accent,info.project.name==='mobile'?'mobile':'comfortable');
    await page.locator('h1').click({position:{x:5,y:5}});
    await page.mouse.move(0,0);
    await page.evaluate(()=>window.scrollTo(0,0));
    await expect(page).toHaveScreenshot(theme+'-'+accent+'.png',{fullPage:true});
  });
}
