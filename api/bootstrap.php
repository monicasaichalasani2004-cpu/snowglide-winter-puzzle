<?php
ini_set('display_errors','0');error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');header('X-Content-Type-Options: nosniff');
ini_set("session.use_strict_mode","1");ini_set("session.use_only_cookies","1");session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off','samesite'=>'Strict']);session_start();
require __DIR__.'/logic.php';
class ApiError extends Exception {public $status;function __construct($status,$message){parent::__construct($message);$this->status=$status;}}
function reject($s,$m){throw new ApiError($s,$m);}
function respond($data=[],$status=200){http_response_code($status);echo json_encode(['ok'=>$status<400]+$data,JSON_INVALID_UTF8_SUBSTITUTE);exit;}
function db(){if(!extension_loaded('mysqli'))reject(503,'Database driver unavailable. Results are not saved.');mysqli_report(MYSQLI_REPORT_ERROR|MYSQLI_REPORT_STRICT);$h=getenv('PUZZLE_DB_HOST');$p=getenv('PUZZLE_DB_PASS');$u=getenv('PUZZLE_DB_USER');$n=getenv('PUZZLE_DB_NAME');if(!$h||!$u||!$n||$p===false)reject(503,'Database settings unavailable. Results are not saved.');$d=new mysqli($h,$u,$p,$n,(int)(getenv('PUZZLE_DB_PORT')?:3306));$d->set_charset('utf8mb4');$d->query("SET time_zone = '+00:00'");return $d;}
function q($sql,$types='',...$args){global $db;$s=$db->prepare($sql);if($types)$s->bind_param($types,...$args);$s->execute();return $s;}
function rows($sql,$types='',...$args){return q($sql,$types,...$args)->get_result()->fetch_all(MYSQLI_ASSOC);}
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
