import React, { useState, useEffect } from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { Users, BookOpen, GraduationCap, Award, CheckCircle, ShieldCheck } from 'lucide-react';
import { defaultStaff } from '../data/defaultData';
import { fetchPublicStaff } from '../services/api';
import { StaffMember } from '../types';

export const FacultyPage: React.FC = () => {
  const [staffList, setStaffList] = useState<StaffMember[]>(defaultStaff);

  useEffect(() => {
    fetchPublicStaff().then((data) => {
      if (data !== null) setStaffList(data);
    });
  }, []);
  return (
    <div>
      <PageBanner
        title="Our Faculty & Mentors"
        subtitle="Dedicated educators committed to academic rigor, pedagogical passion, and individual student care."
        breadcrumbs={[
          { label: 'About Us', path: '/about' },
          { label: 'Our Faculty' }
        ]}
        badge="Teaching Excellence"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Faculty Philosophy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs uppercase font-bold tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
                Educators with Purpose
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy">
                Passionate Teachers Shaping Confident Learners
              </h2>
              <p className="text-school-slate text-base leading-relaxed">
                At Nav Jyoti Sr. Sec. School, our teachers are far more than instructors; they are patient mentors, curriculum guides, and positive role models. Each member of our teaching body is dedicated to understanding the learning journey of every student in their care.
              </p>
              <p className="text-school-slate-light text-sm sm:text-base leading-relaxed">
                We believe that great teaching combines subject command with emotional warmth. Through interactive questions, practical lab demonstrations, and frequent assessment feedback, our faculty ensures that no child is left behind in the pursuit of academic clarity.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-school-navy">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Qualified Subject Specialists</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-semibold text-school-navy">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Continuous Professional Training</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-semibold text-school-navy">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Regular Parent Communication</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm font-semibold text-school-navy">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Remedial & Enrichment Support</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-xl border-4 border-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=80"
                  alt="Faculty Mentorship"
                  className="w-full h-80 object-cover"
                />
              </div>
            </div>
          </div>

          {/* Department Breakdown */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">Academic Departments</h3>
              <p className="text-sm text-slate-500 mt-2">Comprehensive subject faculties across all instructional streams.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
                <BookOpen className="w-8 h-8 text-school-blue mb-3" />
                <h4 className="font-serif font-bold text-lg text-school-navy mb-1">Languages Department</h4>
                <p className="text-xs text-slate-500">English, Hindi, Sanskrit linguistic mastery, expression, and grammar.</p>
              </div>

              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
                <Award className="w-8 h-8 text-school-blue mb-3" />
                <h4 className="font-serif font-bold text-lg text-school-navy mb-1">Science & Math</h4>
                <p className="text-xs text-slate-500">Physics, Chemistry, Biology, Mathematics conceptual problem solving.</p>
              </div>

              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
                <GraduationCap className="w-8 h-8 text-school-blue mb-3" />
                <h4 className="font-serif font-bold text-lg text-school-navy mb-1">Social Sciences & Commerce</h4>
                <p className="text-xs text-slate-500">History, Geography, Political Science, Economics, Accountancy, Business Studies.</p>
              </div>

              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200">
                <ShieldCheck className="w-8 h-8 text-school-blue mb-3" />
                <h4 className="font-serif font-bold text-lg text-school-navy mb-1">IT & Physical Education</h4>
                <p className="text-xs text-slate-500">Computer education, physical fitness drills, athletics, sports mentorship.</p>
              </div>
            </div>
          </div>

          {/* Staff Directory */}
          {staffList.length > 0 ? (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">Our Teaching Faculty</h3>
                <p className="text-sm text-slate-500 mt-2">Verified faculty profiles managed by the school administration.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {staffList.map((member) => (
                  <div key={member.id} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-4">
                    <img
                      src={member.photo_url || '/logo.png'}
                      alt={member.name}
                      className="w-16 h-16 rounded-xl object-cover border-2 border-school-gold flex-shrink-0"
                    />
                    <div>
                      <h4 className="font-serif font-bold text-lg text-school-navy">{member.name}</h4>
                      <p className="text-xs font-semibold text-school-blue">{member.designation}</p>
                      <p className="text-xs text-slate-500 mt-1">{member.department} • {member.qualification}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-amber-50/70 border border-amber-200 text-center max-w-3xl mx-auto">
              <Users className="w-8 h-8 text-school-gold-dark mx-auto mb-2" />
              <h4 className="font-serif font-bold text-lg text-school-navy">Faculty Profile Registry</h4>
              <p className="text-xs sm:text-sm text-school-slate mt-1 max-w-xl mx-auto">
                Faculty profiles and department allotments are maintained and updated directly through the authorized School Administration Portal.
              </p>
            </div>
          )}

        </div>
      </section>
    </div>
  );
};
