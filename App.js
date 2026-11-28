import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { supabase } from './src/supabase';

const C = { bg:'#080B13', panel:'#111725', panel2:'#171F30', text:'#F4F6FC', muted:'#8993A8', line:'#222D40', cyan:'#68E5D2', blue:'#8B8CFF', yellow:'#FFB900' };
const cleanName = v => v.trim().replace(/^@/,'').toLowerCase();
const internalLogin = username => `${cleanName(username)}@login.loom.invalid`;

export default function App() {
  const [session,setSession] = useState(null);
  const [mode,setMode] = useState('register');
  const [nickname,setNickname] = useState('');
  const [username,setUsername] = useState('');
  const [password,setPassword] = useState('');
  const [busy,setBusy] = useState(false);
  const [tab,setTab] = useState('Чаты');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const submit = async () => {
    if (!supabase) return Alert.alert('Нужно подключить Supabase','Добавь URL и Publishable key в .env и разверни серверную функцию регистрации.');
    const name=cleanName(username);
    if (!/^[a-z0-9_]{3,20}$/.test(name)) return Alert.alert('Проверь username','Используй 3–20 символов: латиница, цифры или _.');
    if (password.length < 8) return Alert.alert('Пароль слишком короткий','Используй не менее 8 символов.');
    if (mode==='register' && !nickname.trim()) return Alert.alert('Укажи имя','Напиши имя, которое увидят собеседники.');
    setBusy(true);
    if (mode==='register') {
      const {data,error}=await supabase.functions.invoke('quick-service',{body:{username:name,display_name:nickname.trim(),password}});
      if (error || data?.error) {
        setBusy(false);
        return Alert.alert('Не удалось создать аккаунт',data?.error || error.message);
      }
    }
    const {error}=await supabase.auth.signInWithPassword({email:internalLogin(name),password});
    setBusy(false);
    if (error) Alert.alert('Не удалось войти',error.message);
  };

  if (session) {
    const meta=session.user.user_metadata||{};
    return <SafeAreaView style={s.root}><StatusBar barStyle="light-content"/>
      <View style={s.header}><View><Text style={s.logo}>Loom</Text><Text style={s.sub}>АНОНИМНЫЙ МЕССЕНДЖЕР</Text></View><TouchableOpacity onPress={()=>supabase.auth.signOut()}><Text style={s.logout}>Выйти</Text></TouchableOpacity></View>
      <View style={s.search}><Text style={s.muted}>⌕</Text><Text style={s.searchText}>Поиск</Text></View>
      <View style={s.filters}>{['Все','Новые','Закрепы','Архив','Личные'].map(x=><View key={x} style={[s.pill,x==='Все'&&s.activePill]}><Text style={s.pillText}>{x}</Text></View>)}</View>
      <View style={s.favorite}><View style={s.favIcon}><Text style={{fontSize:24,color:'#111'}}>▣</Text></View><View><Text style={s.chatTitle}>Избранное</Text><Text style={s.muted}>Сохранённые сообщения и заметки</Text></View></View>
      <View style={s.empty}><Text style={s.bubble}>◌</Text><Text style={s.welcome}>Добро пожаловать в Loom</Text><Text style={s.emptyText}>Здесь появятся ваши чаты, каналы и группы. Начните диалог или откройте поддержку.</Text><TouchableOpacity style={s.primary} onPress={()=>Alert.alert('Новый чат','Добавление пользователей и обмен сообщениями — следующий этап разработки.')}><Text style={s.primaryText}>Начать чат</Text></TouchableOpacity><Text style={s.user}>Вы вошли как @{meta.username || 'user'} · {meta.display_name || 'Пользователь Loom'}</Text></View>
      <View style={s.bottom}>{['Чаты','Контакты','Настройки'].map(x=><TouchableOpacity key={x} onPress={()=>setTab(x)} style={s.bottomItem}><Text style={[s.bottomText,tab===x&&{color:C.cyan}]}>{x}</Text></TouchableOpacity>)}</View>
      {tab!=='Чаты'&&<View style={s.overlay}><Text style={s.welcome}>{tab}</Text><Text style={s.emptyText}>{tab==='Контакты'?'Поиск пользователей по @username добавим следующим этапом.':'Профиль, тема, уведомления и приватность добавим следующим этапом.'}</Text><TouchableOpacity onPress={()=>setTab('Чаты')}><Text style={s.logout}>Назад</Text></TouchableOpacity></View>}
    </SafeAreaView>;
  }

  return <SafeAreaView style={s.root}><StatusBar barStyle="light-content"/>
    <View style={s.authWrap}><View style={s.brand}><Text style={s.logo}>Loom</Text><Text style={s.sub}>АНОНИМНЫЙ МЕССЕНДЖЕР</Text></View>
      <View style={s.authCard}><Text style={s.title}>{mode==='register'?'Создать аккаунт':'С возвращением'}</Text><Text style={s.hint}>{mode==='register'?'Регистрация только по username и паролю':'Войди по своему username и паролю'}</Text>
        {mode==='register'&&<><Text style={s.label}>ТВОЁ ИМЯ</Text><TextInput value={nickname} onChangeText={setNickname} placeholder="Например, Алекс" placeholderTextColor={C.muted} style={s.input}/></>}
        <Text style={s.label}>USERNAME</Text><TextInput value={username} onChangeText={v=>setUsername(v.replace(/\s/g,''))} autoCapitalize="none" placeholder="@username" placeholderTextColor={C.muted} style={s.input}/>
        <Text style={s.label}>ПАРОЛЬ</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Минимум 8 символов" placeholderTextColor={C.muted} style={s.input}/>
        <TouchableOpacity style={s.primary} onPress={submit} disabled={busy}>{busy?<ActivityIndicator color="#081019"/>:<Text style={s.primaryText}>{mode==='register'?'Создать аккаунт':'Войти'}</Text>}</TouchableOpacity>
        <TouchableOpacity onPress={()=>setMode(mode==='register'?'login':'register')} style={{padding:14}}><Text style={s.switch}>{mode==='register'?'Уже есть аккаунт? Войти':'Нет аккаунта? Зарегистрироваться'}</Text></TouchableOpacity>
      </View><Text style={s.foot}>Без email и номера телефона · Loom</Text>
    </View>
  </SafeAreaView>;
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:C.bg},authWrap:{flex:1,justifyContent:'center',padding:22},brand:{alignItems:'center',marginBottom:30},logo:{fontSize:43,fontWeight:'900',letterSpacing:-1,color:C.text},sub:{fontSize:10,letterSpacing:3,color:C.muted,marginTop:1},
 authCard:{backgroundColor:C.panel,borderColor:C.line,borderWidth:1,borderRadius:26,padding:22},title:{fontSize:25,fontWeight:'800',color:C.text},hint:{color:C.muted,marginTop:7,marginBottom:20},label:{fontSize:10,fontWeight:'800',letterSpacing:1.5,color:C.muted,marginBottom:8,marginTop:12},input:{backgroundColor:C.panel2,borderWidth:1,borderColor:C.line,borderRadius:14,paddingHorizontal:15,paddingVertical:14,color:C.text,fontSize:15},primary:{backgroundColor:C.cyan,borderRadius:17,padding:16,alignItems:'center',marginTop:22},primaryText:{color:'#07121A',fontWeight:'900',fontSize:16},switch:{color:C.blue,textAlign:'center',fontWeight:'700'},foot:{textAlign:'center',color:C.muted,fontSize:11,marginTop:24},
 header:{paddingHorizontal:22,paddingTop:15,paddingBottom:20,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},logout:{color:C.cyan,fontWeight:'700'},search:{marginHorizontal:18,backgroundColor:C.panel,borderColor:C.line,borderWidth:1,borderRadius:18,padding:14,flexDirection:'row',gap:12},searchText:{color:C.muted},muted:{color:C.muted},filters:{flexDirection:'row',justifyContent:'space-around',paddingVertical:16},pill:{backgroundColor:C.panel2,paddingVertical:9,paddingHorizontal:12,borderRadius:22},activePill:{borderColor:C.blue,borderWidth:1},pillText:{color:C.text,fontWeight:'700',fontSize:12},favorite:{marginTop:3,padding:18,flexDirection:'row',alignItems:'center',gap:15,borderBottomWidth:1,borderColor:C.line},favIcon:{width:54,height:54,borderRadius:28,backgroundColor:C.yellow,alignItems:'center',justifyContent:'center'},chatTitle:{fontSize:18,color:C.text,fontWeight:'800'},empty:{flex:1,alignItems:'center',justifyContent:'center',padding:28},bubble:{fontSize:54,color:'#283247'},welcome:{fontSize:21,fontWeight:'900',color:C.text,textAlign:'center',marginTop:15},emptyText:{fontSize:14,color:C.muted,textAlign:'center',lineHeight:21,marginTop:8},bottom:{flexDirection:'row',justifyContent:'space-around',padding:18,borderTopWidth:1,borderColor:C.line},bottomItem:{padding:8},bottomText:{color:C.muted,fontWeight:'800'},user:{color:C.muted,fontSize:11,marginTop:25},overlay:{position:'absolute',top:160,bottom:70,left:15,right:15,backgroundColor:C.panel,borderRadius:22,padding:25,alignItems:'center',justifyContent:'center'}
});