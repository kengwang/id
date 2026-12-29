// GitHub createdAt / publishedAt and blog article:published_time, in UTC.
import { site } from './site'
export type Milestone = { date: string; title: string; url: string; kind: '项目'|'发行'|'博客'|'记录'; mark?: string }
export const earliestVisibleRepo: Milestone = {
  date:'2019-08-12', title:'PocketMine-MP', kind:'记录', url:site.github+'/PocketMine-MP',
}
function repo(date:string,title:string,mark:string):Milestone {
  return {date,title,mark,kind:'项目',url: title==='HyPlayer' ? 'https://github.com/HyPlayer/HyPlayer' : site.github+'/'+title}
}
function release(date:string,name:string,tag:string):Milestone {
  return {date,title:name+' '+tag,kind:'发行',url:site.github+'/'+name+'/releases/tag/'+tag}
}
function post(date:string,id:number,title:string):Milestone {
  return {date,title,kind:'博客',url:site.blog+'/archives/'+id+'/'}
}
export const milestones: Milestone[] = [
  repo('2026-12-13','id','KW'),
  release('2026-11-04','KWAgent','v0.3.0'),
  repo('2026-11-03','KWAgent','KA'),
  post('2025-08-18',668,'LilCTF · 出题小记'),
  repo('2025-01-05','Flarum.Sdk','FS'),
  repo('2024-11-30','CDUT-CS-WIKI','CW'),
  repo('2024-11-05','BaseCTF','BC'),
  repo('2024-02-25','LyricDb','LD'),
  post('2023-10-15',589,'Aegis Recruit 2023 · 招新 Writeup'),
  release('2023-01-22','ALRC','1.0.0'),
  repo('2023-01-21','ALRC','AL'),
  release('2023-01-01','Depository','1.0.0'),
  repo('2022-12-11','Depository','DI'),
  release('2022-06-06','EarthQuakeWarning','1.0.0'),
  repo('2022-06-05','EarthQuakeWarning','EQ'),
  post('2021-09-21',569,'HyPlayer 2.1.0 发布'),
  repo('2021-04-02','WordMaster','WM'),
  repo('2021-02-14','HyPlayer','HY'),
  post('2020-08-15',528,'如何优雅的用 Multicraft 开 BDS 插件服'),
  release('2020-01-11','BiliDuang','V1.0.0'),
  repo('2020-01-03','BiliDuang','BD'),
  repo('2019-09-27','BangumiFollow','BF'),
  {...earliestVisibleRepo,title:earliestVisibleRepo.title+' · 最早可见的 Fork'},
  {date:'2018-07-17',title:'2018 年的首次公开日历记录',kind:'记录',url:site.github+'?tab=overview&from=2018-07-17&to=2018-07-17'},
  {date:'2017-08-09',title:'加入 GitHub',kind:'记录',url:site.github+'?tab=overview&from=2017-08-09&to=2017-08-09'},
]
