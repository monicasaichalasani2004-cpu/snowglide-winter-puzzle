<?php
function goal($n){if(!in_array($n,[3,4,6,8,10],true))throw new InvalidArgumentException("Unsupported board size");return array_merge(range(1,$n*$n-1),[0]);}
function neighbors($b,$n){$z=array_search(0,$b,true);$a=[];if($z===false)return $a;foreach([-1,1,-$n,$n] as $d){$i=$z+$d;if($i>=0&&$i<count($b)&&abs(intdiv($i,$n)-intdiv($z,$n))+abs($i%$n-$z%$n)===1)$a[]=$i;}return $a;}
function slide($b,$n,$i){if(!in_array($i,neighbors($b,$n),true))return null;$z=array_search(0,$b,true);$b[$z]=$b[$i];$b[$i]=0;return $b;}
function distance($b,$n){$s=0;foreach($b as $i=>$v){if($v)$s+=abs(intdiv($i,$n)-intdiv($v-1,$n))+abs($i%$n-($v-1)%$n);}return $s;}
function generate($n,$difficulty,$mode){if(!in_array($difficulty,["easy","normal","hard"],true)||!in_array($mode,["snow","aurora","gifts"],true))throw new InvalidArgumentException("Invalid puzzle options");$b=goal($n);$path=[];$last=-1;$depth=['easy'=>6,'normal'=>14,'hard'=>26][$difficulty]+($n-4>0?($n-4)*2:0);if($mode==='aurora')$depth+=4;if($mode==='gifts')$depth+=2;for($k=0;$k<$depth;){$z=array_search(0,$b,true);$c=array_values(array_diff(neighbors($b,$n),[$last]));$i=$c[random_int(0,count($c)-1)];$d=$i-$z; // Continue along a row/column when possible, never jump the blank.
 $chain=min(random_int(1,3),$depth-$k);for($j=0;$j<$chain;$j++){if(!in_array($i,neighbors($b,$n),true))break;$path[]=$z;$b=slide($b,$n,$i);$last=$z;$z=$i;$i+=$d;$k++;}}
 if($b===goal($n)){$z=array_search(0,$b,true);$b=slide($b,$n,$z-1);$path[]=$z;}return [$b,array_reverse($path)];}
function estimate($rows,$size=4){if(!in_array($size,[3,4,6,8,10],true))throw new InvalidArgumentException("Invalid prediction size");$rows=array_slice(array_values(array_filter($rows,function($r){return (int)$r['size']===4&&(int)$r['assisted']===0&&$r['status']==='complete';})),0,3);if(!$rows)return ['difficulty'=>'easy','prediction'=>null,'baseline'=>null,'sample'=>0];$values=[];foreach($rows as $r){$n=(int)$r['size'];$values[]=((int)$r['seconds']+2*(int)$r['moves'])/($n*$n);}$v=array_sum($values)/count($values);return ['difficulty'=>$v<6?'hard':($v<15?'normal':'easy'),'prediction'=>round($v*$size*$size,2),'baseline'=>12*$size*$size,'sample'=>count($values)];}
function allowance($d){return ['easy'=>[3,2],'normal'=>[2,1],'hard'=>[1,1]][$d];}
function hintIndex($b,$n){$best=null;$score=PHP_INT_MAX;foreach(neighbors($b,$n) as $i){$s=distance(slide($b,$n,$i),$n);if($s<$score){$best=$i;$score=$s;}}return $best;}

function storySetup($branch){return ['forest'=>[3,'aurora','normal'],'village'=>[4,'gifts','easy'],'rescue'=>[6,'aurora','hard'],'deliver'=>[4,'gifts','normal']][$branch]??null;}
function canAdvanceStory($branch,$next,$completed){return in_array($next,['start'=>['forest','village'],'forest'=>['rescue'],'village'=>['deliver']][$branch]??[],true)&&($branch==='start'||$completed);}
function nextPlayer($owner,$partner,$last){return !$partner?$owner:($last===$owner?$partner:$owner);}
