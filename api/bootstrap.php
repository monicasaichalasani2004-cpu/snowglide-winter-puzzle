<?php
ini_set('display_errors','0');error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
ini_set('session.use_strict_mode','1');ini_set('session.use_only_cookies','1');session_name('SNOWGLIDE_SESSION');
$cookiePath=rtrim(dirname(dirname($_SERVER['SCRIPT_NAME']??'/api/index.php')),'/').'/';
session_set_cookie_params(['path'=>$cookiePath,'httponly'=>true,'secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','samesite'=>'Lax']);
if(!session_start()){http_response_code(503);echo json_encode(['ok'=>false,'error'=>'PHP session storage is unavailable. Contact your server administrator.']);exit;}
require __DIR__.'/logic.php';
class ApiError extends Exception {public $status;function __construct($status,$message){parent::__construct($message);$this->status=$status;}}
function reject($s,$m){throw new ApiError($s,$m);}
function respond($data=[],$status=200){http_response_code($status);echo json_encode(['ok'=>$status<400]+$data,JSON_INVALID_UTF8_SUBSTITUTE);exit;}
// Codd runtime environment is preferred. An optional private JSON file may be
// used ONLY outside public_html (and only if the course permits it).
function databaseSettings(){
 $config=[];$path=getenv('PUZZLE_DB_CONFIG');
 if(!$path){$dir=__DIR__;while(dirname($dir)!==$dir){if(basename($dir)==='public_html'){$path=dirname($dir).'/.snowglide-db.json';break;}$dir=dirname($dir);}}
 if($path&&is_readable($path)){$real=realpath($path);$root=realpath($_SERVER['DOCUMENT_ROOT']??'');$project=realpath(__DIR__.'/..');if(!$real||($root&&$root!=='/'&&strpos($real,$root.'/')===0)||($project&&strpos($real,$project.'/')===0)||preg_match('~/(public_html|www|htdocs)/~',$real))reject(503,'Database configuration must be outside the web directory.');$config=json_decode(file_get_contents($real),true);if(!is_array($config))reject(503,'Private database configuration is invalid.');}
 $settings=[];foreach(['HOST','PORT','NAME','USER','PASS'] as $k){$v=getenv('PUZZLE_DB_'.$k);$settings[$k]=$v!==false?$v:($config[$k]??null);}
 if(!$settings['HOST']||!$settings['USER']||!$settings['NAME']||!is_string($settings['PASS']))reject(503,'Database settings unavailable. Configure the course-assigned MySQL credentials for PHP (see setup guide).');
 $port=filter_var($settings['PORT']??3306,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>65535]]);if(!$port)reject(503,'Invalid database port.');$settings['PORT']=$port;return $settings;
}
function db(){if(!extension_loaded('mysqli'))reject(503,'PHP MySQL driver (mysqli) unavailable. Contact the Codd administrator or install PHP with mysqli locally.');$c=databaseSettings();mysqli_report(MYSQLI_REPORT_ERROR|MYSQLI_REPORT_STRICT);try{$d=mysqli_init();$d->options(MYSQLI_OPT_CONNECT_TIMEOUT,5);$d->real_connect($c['HOST'],$c['USER'],$c['PASS'],$c['NAME'],$c['PORT']);$d->set_charset('utf8mb4');$d->query("SET time_zone = '+00:00'");return $d;}catch(mysqli_sql_exception $e){error_log('Snowglide database connection error code '.$e->getCode());reject(503,'Cannot connect to assigned MySQL. Verify database host, port, username, password and database name.');}}
function q($sql,$types='',...$args){global $db;$s=$db->prepare($sql);if($types)$s->bind_param($types,...$args);$s->execute();return $s;}
function rows($sql,$types='',...$args){
 $stmt=q($sql,$types,...$args);$meta=$stmt->result_metadata();if(!$meta){$stmt->close();return [];}
 $names=[];$values=[];$refs=[];foreach($meta->fetch_fields() as $field){$names[]=$field->name;$values[]=null;}
 foreach($values as &$value)$refs[]=&$value;unset($value);$stmt->bind_result(...$refs);$out=[];while($stmt->fetch()){$row=[];foreach($names as $i=>$name)$row[$name]=$values[$i];$out[]=$row;}$meta->free();$stmt->close();return $out;
}
function one($sql,$types='',...$args){return rows($sql,$types,...$args)[0]??null;}
function strfield($a,$k,$max=64){$v=$a[$k]??null;if(!is_string($v)||strlen($v)<1||strlen($v)>$max)reject(422,'Invalid '.$k);return $v;}
function intfield($a,$k,$min,$max){$v=$a[$k]??null;if(!is_int($v)||$v<$min||$v>$max)reject(422,'Invalid '.$k);return $v;}
function choice($a,$k,$options){$v=strfield($a,$k);if(!in_array($v,$options,true))reject(422,'Invalid '.$k);return $v;}
function uid(){if(empty($_SESSION['uid']))reject(401,'Sign in to use saved features.');return (int)$_SESSION['uid'];}
function event($u,$r,$type,$data=[]){q('INSERT INTO sg_events(user_id,run_id,event_type,details) VALUES(?,?,?,?)','iiss',$u,$r,$type,json_encode($data));}
function history($u){return rows("SELECT r.id,r.status,r.moves,r.seconds,r.assisted,p.size,p.mode,p.difficulty FROM sg_runs r JOIN sg_puzzles p ON p.id=r.puzzle_id WHERE r.user_id=? AND r.status='complete' ORDER BY r.finished_at DESC,r.id DESC LIMIT 100",'i',$u);}
function profile($u){return one('SELECT u.username,p.display_name,p.magic,p.story,f.palette,f.accent,f.scene,f.motion,f.audio_allowed FROM sg_users u JOIN sg_profiles p ON p.user_id=u.id JOIN sg_preferences f ON f.user_id=u.id WHERE u.id=?','i',$u);}
function runrow($id,$u,$lock=false){$r=one('SELECT r.*,p.size,p.mode,p.difficulty,p.board AS initial_board FROM sg_runs r JOIN sg_puzzles p ON p.id=r.puzzle_id WHERE r.id=? AND (r.user_id=? OR r.collaborator=?)'.($lock?' FOR UPDATE':''),'iii',$id,$u,$u);if(!$r)reject(404,'Run not found.');return $r;}
function publicrun($r){foreach(['id','size','moves','seconds','revision','hints','previews','assisted','user_id','collaborator','last_mover'] as $k)$r[$k]=$r[$k]===null?null:(int)$r[$k];$r['board']=json_decode($r['board'],true);$r['initial_board']=json_decode($r['initial_board'],true);unset($r['request_key']);return $r;}

function eligibleHistory($u){return rows("SELECT r.id,r.status,r.moves,r.seconds,r.assisted,p.size FROM sg_runs r JOIN sg_puzzles p ON p.id=r.puzzle_id WHERE r.user_id=? AND r.status='complete' AND r.assisted=0 AND p.size=4 ORDER BY r.finished_at DESC,r.id DESC LIMIT 3",'i',$u);}
