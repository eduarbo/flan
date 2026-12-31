"""Reject unsafe edits and verify generation without building untrusted code."""
# SPDX-License-Identifier: GPL-3.0-or-later
import copy
import json
from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from firmware_configuration import validate, overlay, design_of, theme_of, devicetree, WAKE, DESIGNS
from firmware_customization import BOOT_TREATMENTS, boot_treatment, ACTIONS
from firmware_customization import defaults, profile_for, keymap_source, binding, theme_toggle, power_off, THEME_NODE, POWER_NODE, POWER_HOLD_MS, BOOT_NODE, BOOT_HOLD_MS, with_boot_keys, side_of, boot_hold, DESIGN_NODE, POINTING_INCLUDE, TOSS_NODE, toss_key, design_key, pointing, GAME_CONTROLS, GAME_NODE, game_keys


class Configuration(unittest.TestCase):
    def test_layer_lock(self):
        from firmware_customization import default_layers
        for base in (self.k, self.d):
            c = dict(base, schema='flan-firmware-5', layers=default_layers(base['keymap']))
            validate(c)
            self.assertIn('CONFIG_FLAN_LAYER_LOCK_MS=3000\n',overlay(c, 'left'))
            for ms in (0,1000,5000,10000):
                c['settings']['layerLockMs']=ms
                validate(c)
                self.assertIn(f'CONFIG_FLAN_LAYER_LOCK_MS={ms}\n',overlay(c, 'left'))
                self.assertNotIn('LAYER_LOCK',overlay(c, 'right'))
            for ms in (-1,True,None,1.5,999,2500,11000,'3000'):
                c['settings']['layerLockMs']=ms
                with self.assertRaises(ValueError):validate(c)

    def test_game_controls(self):
        self.assertIn("gctl: gamectl {",GAME_NODE)
        for control, bit in GAME_CONTROLS.items():
            config=copy.deepcopy(self.d)
            config['bindings']=[{'layer':0,'position':0,'action':{'type':'game','control':control}}]
            validate(config)
            self.assertTrue(game_keys(config))
            self.assertIn(GAME_NODE, keymap_source(config))
            self.assertEqual(binding(config['bindings'][0]['action'],'eduarbo')['args'],[str(bit)])
        for control in ('invalid', True, {}, 1):
            config=copy.deepcopy(self.d)
            config['bindings']=[{'layer':0,'position':0,'action':{'type':'game','control':control}}]
            with self.assertRaises(ValueError): validate(config)
    def setUp(self):
        self.c={'schema':'flan-firmware-3','keyboard':'flan36','keymap':'eduarbo','left':0,'right':10,'theme':'dark','settings':defaults('eduarbo'),'bindings':[]}
        self.d={'schema':'flan-firmware-4','keyboard':'flan36','keymap':'eduarbo','left':{'design':2,'theme':'dark'},'right':{'design':9,'theme':'light'},'settings':defaults('eduarbo'),'bindings':[]}
        # A layout without display, power or game keys of its own: Eduardo's settings layer has them all.
        self.k=dict(self.d,keymap='classic',settings=defaults('classic'),bindings=[])
    def test_custom_bindings_and_terms(self):
        self.c['bindings']=[{'layer':0,'position':0,'action':{'type':'key','key':'A','mods':8}}]
        self.c['settings']['tappingTerm']=230;validate(self.c)
        self.assertEqual(profile_for(self.c)['layers'][0]['bindings'][0]['qmk'],0x804)
        self.assertIn('tapping-term-ms = <230>',keymap_source(self.c))
        self.c['keymap']='classic';self.c['settings']=defaults('classic');validate(self.c)
        self.assertIn('&kp 134676484',keymap_source(self.c))
    def test_invalid_data(self):
        cases=[]
        for field,value in [('name','bad"\nCONFIG_X=y'),('sleepMs',1000),('quickTap',50),('tappingTerm',True)]:
            c=copy.deepcopy(self.c);c['settings'][field]=value;cases.append(c)
        for action in [{'type':'key','key':'A);system("x")','mods':0},{'type':'key','key':'C_PP','mods':8},{'type':'modtap','key':'EXCL','mod':'LCTRL'},{'type':'layer','layer':99,'mode':'hold'}]:
            c=copy.deepcopy(self.c);c['bindings']=[{'layer':0,'position':0,'action':action}];cases.append(c)
        c=copy.deepcopy(self.c);c['bindings']=[{'layer':0,'position':0,'action':{'type':'none'}}]*2;cases.append(c)
        for c in cases:
            with self.assertRaises(ValueError):validate(c)
    def test_theme_per_display(self):
        validate(self.d)
        self.assertEqual([(design_of(self.d,s),theme_of(self.d,s)) for s in ('left','right')],[(2,'dark'),(9,'light')])
        self.assertTrue(overlay(self.d,'left').endswith('CONFIG_FLAN_DISPLAY_DESIGN=2\nCONFIG_FLAN_DISPLAY_DARK=y\n'))
        self.assertTrue(overlay(self.d,'right').endswith('CONFIG_FLAN_DISPLAY_DESIGN=9\nCONFIG_FLAN_DISPLAY_DARK=n\n'))
        # Earlier versions keep one theme for both halves.
        self.assertEqual([theme_of(self.c,s) for s in ('left','right')],['dark','dark'])
        for bad in [dict(self.d,theme='dark'),dict(self.d,left=2),dict(self.d,left={'design':2}),dict(self.d,right={'design':9,'theme':'sepia'}),dict(self.d,left={'design':DESIGNS,'theme':'dark'})]:
            with self.assertRaises(ValueError):validate(bad)
    def test_runtime_theme_shortcut(self):
        self.assertFalse(theme_toggle(self.k));self.assertNotIn('dtheme',keymap_source(self.k))
        self.k['bindings']=[{'layer':3,'position':1,'action':{'type':'display','target':'right'}},{'layer':3,'position':3,'action':{'type':'display','target':'both'}}]
        validate(self.k);self.assertTrue(theme_toggle(self.k))
        source=keymap_source(self.k);self.assertTrue(source.endswith(THEME_NODE+BOOT_NODE));self.assertIn('&bt BT_SEL 0\n&dth 1\n&bt BT_SEL 2\n&dth 2\n&bt BT_SEL 4',source)
        # The device name travels to the peripheral in at most 8 characters.
        self.assertIn('dth: dtheme {',THEME_NODE)
        self.assertEqual(binding({'type':'display','target':'left'},'eduarbo'),{'behavior':'dth','args':['0'],'custom':{'type':'display','target':'left'},'qmk':0})
        classic=dict(self.k,keymap='classic',settings=defaults('classic'));validate(classic)
        self.assertIn('&dth 1',keymap_source(classic));self.assertTrue(keymap_source(classic).endswith(THEME_NODE+BOOT_NODE))
        for action in [{'type':'display','target':'up'},{'type':'display'},{'type':'display','target':'left','mods':0}]:
            with self.assertRaises(ValueError):validate(dict(self.k,bindings=[{'layer':0,'position':0,'action':action}]))
        # Version 3 never had the shortcut.
        with self.assertRaises(ValueError):validate(dict(self.c,bindings=self.k['bindings']))
    def test_layer_taps_get_a_deeper_queue(self):
        from firmware_customization import default_layers
        option='CONFIG_SYSTEM_WORKQUEUE_STACK_SIZE=3072\n'
        for keymap in ('classic','eduarbo'):
            c=dict(self.d,schema='flan-firmware-5',keymap=keymap,settings=defaults(keymap),layers=default_layers(keymap),bindings=[])
            validate(c);self.assertNotIn(option,overlay(c,'left'))
            c['bindings']=[{'layer':0,'position':31,'action':{'type':'layertap','layer':1,'key':'TAB'}}]
            validate(c);self.assertNotIn(option,overlay(c,'right'))
            # Eduardo's own layer-tap lets any other key decide it.
            self.assertEqual(option in overlay(c,'left'),keymap=='classic')
    def test_favorites_and_previous(self):
        from firmware_customization import default_layers
        c=dict(self.d,schema='flan-firmware-5',layers=default_layers('eduarbo'),
               left={'design':0,'theme':'dark','favorites':[0,2,16]},
               right={'design':16,'theme':'light','favorites':[2,16]},
               bindings=[{'layer':0,'position':0,'action':{'type':'designprev','target':'both'}}])
        validate(c)
        self.assertTrue(design_key(c))
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x10005',overlay(c,'left'))
        self.assertIn('CONFIG_FLAN_DISPLAY_PEER_CYCLE_MASK=0x10004',overlay(c,'left'))
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x10004',overlay(c,'right'))
        self.assertIn('&dds 6',keymap_source(c))
        for invalid in ([],[0,0],[2],[0,DESIGNS],[0,True]):
            bad=copy.deepcopy(c);bad['left']['favorites']=invalid
            with self.assertRaises(ValueError):validate(bad)
    def test_alley_design_and_cycle_mask(self):
        from firmware_customization import default_layers
        c=dict(self.d,schema='flan-firmware-5',layers=default_layers('eduarbo'),
               left={'design':29,'theme':'dark','favorites':[26,27,28,29]},
               right={'design':29,'theme':'light','favorites':[29]})
        validate(c)
        left=overlay(c,'left');right=overlay(c,'right')
        self.assertIn('CONFIG_FLAN_DISPLAY_DESIGN=29\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_PEER_DESIGN=29\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x3c000000\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_PEER_CYCLE_MASK=0x20000000\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x20000000\n',right)
        for side in ('left','right'): del c[side]['favorites']
        validate(c)
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x1fff9ffff\n',overlay(c,'left'))
        for reserved in (17,18,33,34):
            bad=copy.deepcopy(c);bad['left']['design']=reserved
            with self.assertRaises(ValueError): validate(bad)
            bad=copy.deepcopy(c);bad['left']['favorites']=[29,reserved]
            with self.assertRaises(ValueError): validate(bad)
    def test_ride_design_and_cycle_mask(self):
        from firmware_customization import default_layers
        c=dict(self.d,schema='flan-firmware-5',layers=default_layers('eduarbo'),
               left={'design':30,'theme':'light','favorites':[29,30]},
               right={'design':30,'theme':'dark','favorites':[30]})
        validate(c)
        left=overlay(c,'left');right=overlay(c,'right')
        self.assertIn('CONFIG_FLAN_DISPLAY_DESIGN=30\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_PEER_DESIGN=30\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x60000000\n',left)
        self.assertIn('CONFIG_FLAN_DISPLAY_CYCLE_MASK=0x40000000\n',right)
    def test_boot_treatment(self):
        self.assertEqual(boot_treatment(self.d),0)
        for side in ('left','right'):self.assertNotIn('DISPLAY_BOOT',overlay(self.d,side))
        for number,name in enumerate(BOOT_TREATMENTS,1):
            for keymap in ('eduarbo','classic'):
                c=dict(self.d,keymap=keymap,settings=dict(defaults(keymap),boot=name));validate(c);self.assertEqual(boot_treatment(c),number)
                for side in ('left','right'):self.assertIn(f'CONFIG_FLAN_DISPLAY_BOOT={number}\n',overlay(c,side))
        self.assertEqual(BOOT_TREATMENTS,('seal','flash','meet'))
        for value in ('','none',0,1,'Seal',None):
            with self.assertRaises(ValueError):validate(dict(self.d,settings=dict(defaults('eduarbo'),boot=value)))

    def test_power_off_key(self):
        self.assertFalse(power_off(self.k));self.assertNotIn('SOFT_OFF',overlay(self.k,'left')+overlay(self.k,'right'));self.assertNotIn('poweroff',keymap_source(self.k))
        self.k['bindings']=[{'layer':3,'position':0,'action':{'type':'poweroff'}}]
        validate(self.k);self.assertTrue(power_off(self.k));self.assertFalse(theme_toggle(self.k))
        # Each half turns itself off, so each compiles ZMK's soft-off.
        for side in ('left','right'):self.assertIn('CONFIG_ZMK_PM_SOFT_OFF=y\n',overlay(self.k,side))
        source=keymap_source(self.k);self.assertTrue(source.endswith(POWER_NODE+BOOT_NODE));self.assertIn('&pwr 0 0\n&bt BT_SEL 1\n',source)
        # The reset button is inside the case: each half gets the devicetree that lets its innermost
        # thumb key wake it, on the pins of that key's row and column. Without the key there is none.
        self.assertEqual({side:devicetree(dict(self.k,bindings=[]),side) for side in ('left','right')},{'left':'','right':''})
        for side,row,column in (('left',5,8),('right',18,8)):
            text=devicetree(self.k,side);self.assertEqual(WAKE[side],{'row':row,'column':column})
            for part in (f'wake_key: wake_key {{ gpios = <&pro_micro {row} (GPIO_ACTIVE_HIGH | GPIO_PULL_DOWN)>; }}','compatible = "zmk,gpio-key-wakeup-trigger"; trigger = <&wake_key>; wakeup-source;',
                         f'extra-gpios = <&pro_micro {column} GPIO_ACTIVE_HIGH>','compatible = "zmk,soft-off-wakeup-sources"; wakeup-sources = <&wake_scan>'):self.assertIn(part,text)
        # A tap does nothing; only a hold of two seconds reaches &soft_off, and any other key cancels it.
        self.assertEqual(POWER_HOLD_MS,2000)
        for part in ('compatible = "zmk,behavior-hold-tap"','flavor = "hold-preferred"','hold-trigger-key-positions = <255>','tapping-term-ms = <2000>','bindings = <&soft_off>, <&none>'):self.assertIn(part,POWER_NODE)
        self.assertEqual(binding({'type':'poweroff'},'eduarbo'),{'behavior':'pwr','args':['0','0'],'custom':{'type':'poweroff'},'qmk':0})
        self.assertEqual(binding({'type':'poweroff'},'classic'),{'behavior':'pwr','args':['0','0'],'custom':{'type':'poweroff'}})
        self.k['bindings'].append({'layer':3,'position':1,'action':{'type':'display','target':'both'}})
        validate(self.k);self.assertTrue(keymap_source(self.k).endswith(THEME_NODE+POWER_NODE+BOOT_NODE))
        classic=dict(self.k,keymap='classic',settings=defaults('classic'));validate(classic);self.assertIn('&pwr 0 0',keymap_source(classic))
        with self.assertRaises(ValueError):validate(dict(self.k,bindings=[{'layer':0,'position':0,'action':{'type':'poweroff','hold':500}}]))
        with self.assertRaises(ValueError):validate(dict(self.c,bindings=[{'layer':3,'position':0,'action':{'type':'poweroff'}}]))
    def test_boot_key_on_each_half_behind_a_hold(self):
        # Both stock layouts keep one held Boot key per half.
        for keymap,added in (('classic',24),('colemak-dh',24)):
            config=dict(self.d,keymap=keymap,settings=defaults(keymap));validate(config);profile=profile_for(config)
            keys=[(l,p) for l,layer in enumerate(profile['layers']) for p,b in enumerate(layer['bindings']) if b['behavior']=='bth']
            self.assertEqual({side_of(p) for _,p in keys},{'left','right'});self.assertIn((3,added),keys);self.assertEqual(len(keys),2)
            source=keymap_source(config);self.assertTrue(source.endswith(BOOT_NODE));self.assertNotIn('&bootloader ',source);self.assertNotIn('&bootloader\n',source)
        # The personal profile uses a live power mode, including after restoring an old export.
        config=dict(self.d,bindings=[]);validate(config);profile=profile_for(config)
        self.assertEqual([(l,p) for l,layer in enumerate(profile['layers']) for p,b in enumerate(layer['bindings']) if b['behavior']=='pmode'],[(3,20)])
        self.assertFalse(boot_hold(profile))
        self.assertNotIn('&bootloader',keymap_source(config))
        self.assertIn('&pmode',keymap_source(config))
        self.assertTrue(all(f(config) for f in (theme_toggle,power_off,design_key,toss_key,game_keys)));self.assertFalse(pointing(config))
        self.assertEqual([side_of(p) for p in (0,4,5,9,24,25,30,32,33,35)],['left','left','right','right','left','right','left','left','right','right'])
        # A touch does nothing; two seconds reach ZMK's &bootloader, which acts on the half the key is on.
        self.assertEqual(BOOT_HOLD_MS,2000);self.assertIn('bth: boothold {',BOOT_NODE)
        for part in ('compatible = "zmk,behavior-hold-tap"','flavor = "hold-preferred"','hold-trigger-key-positions = <255>','tapping-term-ms = <2000>','bindings = <&bootloader>, <&none>'):self.assertIn(part,BOOT_NODE)
        for keymap in ('eduarbo','classic'):self.assertEqual(binding({'type':'bootloader'},keymap)['behavior'],'bth')
        # The owner's own use of the default position wins, and a half can be left without one.
        config=dict(self.d,bindings=[{'layer':3,'position':25,'action':{'type':'none'}}]);validate(config)
        self.assertEqual({side_of(p) for layer in profile_for(config)['layers'] for p,b in enumerate(layer['bindings']) if b['behavior']=='bth'},set())
    def test_keyboard_and_typing_actions(self):
        wanted={'bt':('bt',['BT_SEL','3']),'btclear':('bt',['BT_CLR']),'output':('out',['OUT_TOG']),'capsword':('caps_word',[]),'sticky':('sk',['LALT']),'repeat':('key_repeat',[])}
        actions=[{'type':'bt','profile':3},{'type':'btclear'},{'type':'output','to':'toggle'},{'type':'capsword'},{'type':'sticky','mod':'LALT'},{'type':'repeat'}]
        for action in actions:
            for keymap in ('eduarbo','classic'):
                b=binding(action,keymap);self.assertEqual((b['behavior'],b['args']),wanted[action['type']]);self.assertEqual(b['custom'],action)
        self.d['bindings']=[{'layer':3,'position':15+i,'action':a} for i,a in enumerate(actions[:3])]+[{'layer':0,'position':i,'action':a} for i,a in enumerate(actions[3:])]
        validate(self.d);source=keymap_source(self.d)
        for text in ('&bt BT_SEL 3','&bt BT_CLR','&out OUT_TOG','&caps_word','&sk LALT','&key_repeat'):self.assertIn(text,source)
        for action in [{'type':'bt','profile':5},{'type':'bt','profile':'1'},{'type':'bt'},{'type':'output','to':'radio'},{'type':'sticky','mod':'RSHFT'},{'type':'capsword','word':1},{'type':'repeat','n':2}]:
            with self.assertRaises(ValueError):validate(dict(self.d,bindings=[{'layer':0,'position':0,'action':action}]))
        # Version 3 never had them.
        with self.assertRaises(ValueError):validate(dict(self.c,bindings=[{'layer':0,'position':0,'action':{'type':'capsword'}}]))
    def test_actions_the_layouts_use(self):
        # Every binding of the three layouts is an editor choice (check_binding_parity.cjs). These are the ones that
        # came last: a reboot, tap-holds of the right side, Eduardo's Super, layer-taps and macOS/Winux switch.
        self.assertEqual(binding({'type':'reset'},'classic'),{'behavior':'sys_reset','args':[],'custom':{'type':'reset'}})
        self.assertEqual(binding({'type':'reset'},'eduarbo')['qmk'],0x7c01)
        self.assertEqual(binding({'type':'modtap','key':'ENTER','mod':'RSHFT'},'classic')['args'],['RSHFT','ENTER'])
        for action,code in [({'type':'modtap','key':'ESC','mod':'SUPER'},0x2d29),({'type':'modtap','key':'ENTER','mod':'RCTRL'},0x3128),({'type':'layertap','key':'TAB','layer':4},0x442b)]:
            b=binding(action,'eduarbo');self.assertEqual((b['behavior'],b['args'],b['qmk']),('et',[str(code)]*2,code))
        self.assertEqual(binding({'type':'basetoggle'},'eduarbo')['args'],[str(0x7e40)])
        self.d['bindings']=[{'layer':3,'position':9,'action':{'type':'reset'}},{'layer':3,'position':17,'action':{'type':'basetoggle'}},
            {'layer':0,'position':30,'action':{'type':'modtap','key':'ESC','mod':'SUPER'}},{'layer':0,'position':34,'action':{'type':'layertap','key':'TAB','layer':4}}]
        validate(self.d);source=keymap_source(self.d)
        for text in ('&sys_reset','&ek 32320','&et 11561 11561','&et 17451 17451'):self.assertIn(text,source)
        classic=dict(self.d,keymap='classic',settings=defaults('classic'))
        classic['bindings']=[{'layer':3,'position':9,'action':{'type':'reset'}},{'layer':0,'position':33,'action':{'type':'modtap','key':'ENTER','mod':'RGUI'}}]
        validate(classic);self.assertIn('&mt RGUI ENTER',keymap_source(classic))
        for keymap,action in [('classic',{'type':'modtap','key':'ESC','mod':'SUPER'}),('classic',{'type':'basetoggle'}),('eduarbo',{'type':'modtap','key':'ESC','mod':'HYPER'}),('eduarbo',{'type':'reset','half':'left'})]:
            with self.assertRaises(ValueError):validate(dict(self.d,keymap=keymap,settings=defaults(keymap),bindings=[{'layer':0,'position':0,'action':action}]))
    def test_stick_key_and_peer_design(self):
        # The left half is told the design the right was built with; the right needs nothing of the kind.
        self.assertIn('CONFIG_FLAN_DISPLAY_PEER_DESIGN=9\n',overlay(self.k,'left'));self.assertNotIn('PEER_DESIGN',overlay(self.k,'right'))
        self.assertFalse(toss_key(self.k));self.assertNotIn('dtoss',keymap_source(self.k))
        self.k['bindings']=[{'layer':3,'position':12,'action':{'type':'toss'}}]
        validate(self.k);self.assertTrue(toss_key(self.k));self.assertIn(TOSS_NODE,keymap_source(self.k));self.assertIn('toss: dtoss {',TOSS_NODE)
        self.assertEqual(profile_for(self.k)['layers'][3]['bindings'][12]['behavior'],'toss')
        self.assertEqual(profile_for(self.k)['layers'][3]['bindings'][12]['args'],[])
        self.k['bindings'][0]['action']={'type':'toss','far':1}
        with self.assertRaises(ValueError):validate(self.k)
        for design in (12,13,14):validate(dict(self.d,bindings=[],left={'design':design,'theme':'dark'}))
    def test_layers(self):
        from firmware_customization import layers_of, default_layers, base_profile, layer_names_words
        # Before schema 5 a configuration keeps all of its layout's layers, with their usual short names.
        self.assertEqual([l['short'] for l in layers_of(self.d)],['MAC','WIN','FN','CFG','SYM','GAME'])
        for side in ('left','right'): self.assertIn('CONFIG_FLAN_DISPLAY_LAYER_NAMES="MAC,WIN,FN,CFG,SYM,GAME"\n',overlay(self.d,side))
        c=dict(self.d,schema='flan-firmware-5',keymap='classic',settings=defaults('classic'),
               layers=[{'source':0,'name':'Base','short':'BASE'},{'source':2,'name':'Símbolos','short':'SYM'},{'source':None,'name':'Juego','short':'GAME'}],
               bindings=[{'layer':2,'position':0,'action':{'type':'key','key':'A','mods':0}},{'layer':0,'position':35,'action':{'type':'layer','layer':2,'mode':'toggle'}}])
        validate(c)
        p=profile_for(c)
        self.assertEqual([l['display'] for l in p['layers']],['BASE','SYM','GAME'])
        # The layout's thumb that held Números, now gone, does nothing; the one that held Símbolos reaches its new place.
        base=base_profile('classic')
        self.assertEqual(base['layers'][0]['bindings'][31],{'behavior':'mo','args':['1']})
        self.assertEqual(p['layers'][0]['bindings'][31],{'behavior':'none','args':[]})
        self.assertEqual(p['layers'][0]['bindings'][34],{'behavior':'mo','args':['1']})
        self.assertEqual(p['layers'][0]['bindings'][35]['behavior'],'tog')
        self.assertEqual(p['layers'][2]['bindings'][1],{'behavior':'trans','args':[]})
        self.assertEqual(p['layers'][2]['bindings'][0]['behavior'],'kp')
        src=keymap_source(c)
        self.assertEqual(src.count('bindings = <'),3); self.assertIn('layer2 { bindings',src)
        self.assertIn('CONFIG_FLAN_DISPLAY_LAYER_NAMES="BASE,SYM,GAME"\n',overlay(c,'right'))
        self.assertEqual(layer_names_words(c)[0],int.from_bytes(b'BASE','little'))
        for bad in [[],[{'source':1,'name':'X','short':'X'}],[{'source':0,'name':'Base','short':'base'}],[{'source':0,'name':'Base','short':'TOOLONG'}],
                    [{'source':0,'name':'Base','short':'B'},{'source':0,'name':'Otra','short':'O'}],[{'source':0,'name':'','short':'B'}],
                    [{'source':0,'name':'B','short':'B'}]+[{'source':None,'name':'B','short':'B'}]*8]:
            with self.assertRaises(ValueError):validate(dict(c,layers=bad,bindings=[]))
        with self.assertRaises(ValueError):validate(dict(c,bindings=[{'layer':3,'position':0,'action':{'type':'none'}}]))
        with self.assertRaises(ValueError):validate(dict(c,bindings=[{'layer':0,'position':0,'action':{'type':'layer','layer':3,'mode':'hold'}}]))
        # Eduardo's layers are renamed, never moved or removed.
        e=dict(self.d,schema='flan-firmware-5',layers=[dict(l,short='X'+str(i)) for i,l in enumerate(default_layers('eduarbo'))])
        validate(e); self.assertEqual([l['display'] for l in profile_for(e)['layers']],['X0','X1','X2','X3','X4','X5'])
        with self.assertRaises(ValueError):validate(dict(e,layers=e['layers'][:5]))
    def test_design_key_and_mouse_keys(self):
        self.assertFalse(design_key(self.k));self.assertFalse(pointing(self.k));self.assertNotIn('ddesign',keymap_source(self.k));self.assertNotIn('pointing.h',keymap_source(self.k))
        self.k['bindings']=[{'layer':3,'position':15,'action':{'type':'design','target':'right'}}]
        validate(self.k);self.assertTrue(design_key(self.k));self.assertIn('&dds 1',keymap_source(self.k));self.assertIn(DESIGN_NODE,keymap_source(self.k));self.assertIn('dds: ddesign {',DESIGN_NODE)
        self.assertNotIn('POINTING',overlay(self.k,'left'))
        # Mouse keys bring ZMK's pointing support to the left half only, and its header to the keymap.
        actions=[({'type':'click','button':'right'},'&mkp RCLK'),({'type':'pointer','dir':'left'},'&mmv MOVE_LEFT'),({'type':'scroll','dir':'down'},'&msc SCRL_DOWN')]
        for keymap in ('eduarbo','classic'):
            config=dict(self.k,keymap=keymap,settings=defaults(keymap),bindings=[{'layer':3,'position':15+i,'action':a} for i,(a,_) in enumerate(actions)]);validate(config)
            source=keymap_source(config);self.assertTrue(pointing(config));self.assertTrue(source.startswith(POINTING_INCLUDE))
            for _,text in actions:self.assertIn(text,source)
            self.assertIn('CONFIG_ZMK_POINTING=y\n',overlay(config,'left'));self.assertNotIn('POINTING',overlay(config,'right'));self.assertEqual('INPUT_GPIO_KEYS' in overlay(config,'left'),power_off(config))
            # With the wake key as well, Zephyr's button driver must not take the matrix pin.
            both=dict(config,bindings=config['bindings']+[{'layer':3,'position':0,'action':{'type':'poweroff'}}]);validate(both)
            self.assertIn('CONFIG_INPUT_GPIO_KEYS=n\n',overlay(both,'left'));self.assertNotIn('INPUT_GPIO_KEYS',overlay(both,'right'))
        for action in [{'type':'design','target':'up'},{'type':'click','button':'back'},{'type':'pointer','dir':'in'},{'type':'scroll'},{'type':'click','button':'left','hold':1}]:
            with self.assertRaises(ValueError):validate(dict(self.k,bindings=[{'layer':0,'position':0,'action':action}]))
    def test_original_reference_and_legacy(self):
        validate({'schema':'flan-display-1','keyboard':'flan36','left':0,'right':10,'theme':'light'})
        original=json.loads((Path(__file__).resolve().parents[2]/'firmware/keymaps/eduarbo/profile.json').read_text())
        # The personal reference already contains the mode key.
        built=profile_for(self.c)['layers'];different=[(l,p) for l,layer in enumerate(original['layers']) for p,b in enumerate(layer['bindings']) if built[l]['bindings'][p]!=b]
        self.assertEqual(different,[]);self.assertEqual(built[3]['bindings'][20]['behavior'],'pmode')
        self.assertEqual(binding({'type':'layer','layer':4,'mode':'hold'},'eduarbo')['qmk'],0x5224)



class Sizes(unittest.TestCase):
    """Flan42, 46 and 54: their own key positions, Flan36's 36 keys and the keys each adds."""
    def config(self,keyboard,keymap='classic',bindings=()):
        from firmware_customization import default_layers
        return {'schema':'flan-firmware-5','keyboard':keyboard,'keymap':keymap,'layers':default_layers(keymap),'left':{'design':2,'theme':'dark'},
                'right':{'design':9,'theme':'light'},'settings':defaults(keymap,keyboard),'bindings':list(bindings)}
    def test_positions(self):
        from keyboard_sizes import KEYBOARDS, count
        for keyboard in KEYBOARDS:
            n=count(keyboard);self.assertEqual(defaults('classic',keyboard)['name'],keyboard.replace('flan','Flan'))
            key=lambda p:{'layer':1,'position':p,'action':{'type':'key','key':'F5','mods':0}}
            validate(self.config(keyboard,bindings=[key(n-1)]))
            for bad in (n,-1):
                with self.assertRaises(ValueError):validate(self.config(keyboard,bindings=[key(bad)]))
            if keyboard!='flan36':
                # Earlier schemas were Flan36's alone.
                older={k:v for k,v in self.config(keyboard).items() if k!='layers'}
                validate(dict(older,schema='flan-firmware-4',keyboard='flan36',settings=defaults('classic')))
                with self.assertRaises(ValueError):validate(dict(older,schema='flan-firmware-4'))
        with self.assertRaises(ValueError):validate(self.config('flan48'))
    def test_layouts(self):
        from keyboard_sizes import KEYBOARDS, core, added, stock_base, rows
        for keymap in ('classic','colemak-dh','eduarbo'):
            flan36=profile_for(self.config('flan36',keymap))
            for keyboard in KEYBOARDS[1:]:
                sized=profile_for(self.config(keyboard,keymap))
                for l,layer in enumerate(sized['layers']):
                    self.assertEqual([layer['bindings'][p] for p in core(keyboard)],flan36['layers'][l]['bindings'],(keymap,keyboard,l))
                    for p in added(keyboard):
                        b=layer['bindings'][p]
                        if l<(2 if keymap=='eduarbo' else 1):
                            name=stock_base(keyboard)[p]['args'][0]
                            self.assertEqual(b,{'behavior':'ek','args':[str(ACTIONS[name]['qmk'])],'qmk':ACTIONS[name]['qmk']} if keymap=='eduarbo' else {'behavior':'kp','args':[name]})
                        else:self.assertEqual(b['behavior'],'trans')
                source=keymap_source(self.config(keyboard,keymap))
                if keymap=='eduarbo':
                    body=source.split('macos {')[1].split('>; };')[0].strip().splitlines()[1:]
                    self.assertEqual([len(line.split('&'))-1 for line in body],rows(keyboard))
                else:self.assertEqual(source.split('base { bindings = <')[1].split('>;')[0].count('&'),len(sized['layers'][0]['bindings']))
    def test_edits_on_added_and_core_keys(self):
        from keyboard_sizes import core
        for keyboard,extra in (('flan42',0),('flan46',3),('flan54',47)):
            edits=[{'layer':0,'position':extra,'action':{'type':'key','key':'F13','mods':0}},{'layer':0,'position':core(keyboard)[0],'action':{'type':'key','key':'F14','mods':0}}]
            config=self.config(keyboard,bindings=edits);validate(config)
            built=profile_for(config)['layers'][0]['bindings']
            self.assertEqual([built[extra]['custom']['key'],built[core(keyboard)[0]]['custom']['key']],['F13','F14'])
    def test_display_position_map(self):
        """firmware/display's flan_core_position agrees with the sizes' positions."""
        import subprocess,tempfile
        from keyboard_sizes import KEYBOARDS, core, count
        root=Path(__file__).resolve().parents[2]
        program='#include <stdio.h>\n#include "render.h"\nint main(void){unsigned n[]={36,42,46,54};for(int k=0;k<4;++k)for(unsigned p=0;p<n[k];++p)printf("%u\\n",flan_core_position(p,n[k]));return 0;}\n'
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(['clang','-std=gnu11','-I',str(root/'firmware/display'),'-x','c','-','-o',d+'/map'],input=program.encode(),check=True)
            values=iter(map(int,subprocess.check_output([d+'/map'],text=True).split()))
        for keyboard in KEYBOARDS:
            back={p:i for i,p in enumerate(core(keyboard))}
            got=[next(values) for _ in range(count(keyboard))]
            self.assertEqual([g if g<36 else None for g in got],[back.get(p) for p in range(count(keyboard))],keyboard)


if __name__=='__main__':unittest.main()
