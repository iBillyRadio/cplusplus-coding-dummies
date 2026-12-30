// Some steps already say the right thing before anybody wrote a line. There the output proves nothing, so other good ways are known by their shape.
// [regex on the code without spaces and std::, what is different about this way]
export const otherWays: Record<string, [way: string, note: string][]> = {
  'lesson-9#2': [
    [String.raw`Node\((?:const)?int(?!val\))(\w+)\)\{(?:this->)?val=\1;\}`, 'The same idea, only with your own name for the number.'],
    [String.raw`Node\((?:const)?int(\w+)\)(?:\{this->val=\1;\}|:val[({]\1[)}]\{;?\})`, 'You told Robo very exactly which val gets the number. That is good style, too.'],
  ],
  'lesson-pointers#1': [
    [String.raw`cout<<(?:[^;"]|"[^"]*")*?&score(?!\w)`, 'You print the address together with something else. Fine!'],
    [String.raw`\*?(\w+)[=({]+&score[)}]*;.*cout<<[^;]*(?<![\w*])\1(?!\w)`, 'You kept the address in a pointer first. That is already the next step of this lesson!'],
    [String.raw`printf\("[^"]*%p[^"]*",(?:\(void\*\))?&score\)`, 'printf is the old way from the language C. It works here, too.'],
  ],
  'lesson-rule3#1': [
    [String.raw`~Box\(\)(?:noexcept)?\{(?:if\((?:this->)?p(?:!=nullptr)?\)\{?)?delete(?:this->)?p;\}?(?:(?:this->)?p=nullptr;)?\}`, 'You look first, or you clean up a bit more. That is safe. But delete on an empty pointer does nothing anyway, so the short way is enough.'],
    [String.raw`^(?!.*deletep).*unique_ptr<int>p[;{(]`, 'A smart pointer cleans up by itself. At work this is even the better way! But here you should see once what it does for you in secret.'],
  ],
  'lesson-testing#1': [[String.raw`#include<(?:cassert|assert\.h)>.*(?<!_)assert\([^;]+\);`, 'You check something else that is true. An assert is an assert.']],
  'lesson-testing#2': [
    [String.raw`(?<!_)assert\(\(?add\(2,3\)==5\)?(?:&&"[^"]*")?\);`, 'The same check, with a few more signs around it.'],
    [String.raw`(\w+)[=({]+add\(2,3\)[)}]*;.*(?<!_)assert\((?:\1==5|5==\1)\);`, 'You kept the answer in a box first and checked the box. Good if you need it again.'],
    [String.raw`if\((?:add\(2,3\)!=5|!\(add\(2,3\)==5\))\)\{?[^}]*(?:return[1-9-]|abort\(|exit\(|throw)`, 'You wrote the check yourself with if. assert does the same in one short line, and it also tells you the line number.'],
  ],
  'lesson-testing#3': [
    [String.raw`(?<!_)assert\(\(?(?:(?:!|not)items\.empty\(\)|items\.empty\(\)==false|items\.size\(\)(?:>0|>=1|!=0|==1)?|(?:0<|1<=|0!=|1==)items\.size\(\)|items\.begin\(\)!=items\.end\(\))\)?(?:&&"[^"]*")?\);`, 'Another way to ask the same question.'],
    [String.raw`if\((?:items\.empty\(\)|items\.size\(\)(?:==0|<1))\)\{?[^}]*(?:return[1-9-]|abort\(|exit\(|throw)`, 'You wrote the check yourself with if. assert does the same in one short line, and it also tells you the line number.'],
  ],
  'lesson-refactoring#1': [[String.raw`int(\w*(?:[hH]ealth|HEALTH|hp|HP|[lL]ife|[lL]ives|[eE]nergy)\w*)(?:[=({]+100[)}]*;|;\1=100;).*cout<<\1(?!\w)`, 'Your name or your way to fill the box is a bit different. Everybody can still read what it means, and that is the point.']],
  'lesson-refactoring#2': [
    [String.raw`(?:const|constexpr)(?:static)?(?:double|float|auto)([A-Za-z_]\w*)[={(]+3\.14.*(?:\*\1(?!\w)|(?<!\w)\1\*)`, 'You gave the number a name that nobody can change. Exactly the idea.'],
    [String.raw`#define([A-Za-z_]+)\(?3\.14.*(?:\*\1(?!\w)|(?<!\w)\1\*)`, '#define is the old way. It only swaps text before the program is built. const has a type, so the compiler can help you.'],
    [String.raw`(?:double|float|auto)([A-Za-z_]\w*)[={(]+3\.14.*(?:\*\1(?!\w)|(?<!\w)\1\*)`, 'You gave the number a name, and that is the big step. With const in front, nobody can change it by accident.'],
  ],
  'lesson-refactoring#3': [[String.raw`^(?!.*(?:==|!=)(?:true|false)).*(?:isDead\?|isDead&&|if\(isDead(?:\)|&&))`, 'Shorter still! It works. With a plain if most people read it faster.']],
  'lesson-danger#2': [
    [String.raw`(?:int|auto)first(?:[=({]+|;first=)(?:v\[0\]|v\.front\(\)|v\.at\(0\)|\*v\.begin\(\)|\*v\.data\(\)|v\.begin\(\)\[0\])[)}]*;`, 'You made a real copy, just written in another way.'],
    [String.raw`v\.reserve\((?:[4-9]|[1-9]\d+)\);(?:const)?(?:int|auto)&first=v`, 'Clever! You made enough room first, so v does not move and the reference stays good. But one more push_back than you planned, and it breaks. A copy is always safe.'],
  ],
  'lesson-locks#1': [
    [String.raw`m\.lock\(\);(?:total\+\+|\+\+total|total\+=1);m\.unlock\(\);`, 'You lock and unlock by hand. That works. But if something goes wrong in between, or you return early, nobody gives the key back. lock_guard always does.'],
    [String.raw`voidadd\(\)\{m\.lock\(\);for\(.*\}?m\.unlock\(\);\}intmain`, 'You keep the key for the whole loop and give it back by hand. That works. But if something goes wrong in between, nobody gives it back. lock_guard always does.'],
    [String.raw`(?:atomic<int>|atomic_int)total[;={(]`, 'An atomic number needs no key at all. For one single number that is even faster! As soon as two things must fit together, you need the key again.'],
  ],
  'lesson-locks#2': [
    [String.raw`(?<![\w.])lock\((?:from\.key,to\.key|to\.key,from\.key)\);(?=.*adopt_lock.*adopt_lock|.*from\.coins--;to\.coins\+\+;.*from\.key\.unlock\(\);)(?=.*adopt_lock.*adopt_lock|.*from\.coins--;to\.coins\+\+;.*to\.key\.unlock\(\);)`, 'lock takes both keys in one go, and then you take care of giving them back. scoped_lock is these lines in one.'],
    [String.raw`defer_lock.*defer_lock[)}];lock\(\w+,\w+\);from\.coins`, 'You prepared both keys and then took them in one go. scoped_lock is these three lines in one.'],
    [String.raw`mutex(\w+);.*voidgive.*(?:lock_guard|scoped_lock|unique_lock)(?:<mutex>)?\w+[({]\1[)}];from\.coins`, 'One key for all piggy banks. That is safe, and nobody can block each other. But then only one pair at a time can swap coins. With 1000 piggy banks that is slow.'],
  ],
};
